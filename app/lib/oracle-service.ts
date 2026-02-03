
import { gridStatsClient } from "./grid-client";

export interface OracleScenario {
    id: string;
    question: string;
    context: {
        playersAliveTeam: number;
        playersAliveEnemy: number;
        bombPlanted: boolean;
        timeRemaining: number;
        economyTeam: number;
        economyEnemy: number;
        teamId?: string;  // For fetching real stats
    };
}

export interface OraclePrediction {
    originalWinRate: number;
    hypotheticalWinRate: number;
    recommendation: "Save" | "Retake" | "Force" | "Eco" | "Push";
    confidence: number;
    reasoning: string;
}

// Query for segment (round) level win rates
const GET_SEGMENT_STATS_QUERY = `
  query GetSegmentStats($teamId: ID!, $timeWindow: TimeRangeFilter!) {
    teamStatistics(teamId: $teamId, filter: { timeWindow: $timeWindow }) {
      segment {
        type
        count
        won { value percentage }
        firstKill { value percentage }
      }
      game {
        won { value percentage }
      }
    }
  }
`;

interface SegmentStatsResponse {
    teamStatistics: {
        segment: Array<{
            type: string;
            count: number;
            won: Array<{ value: boolean; percentage: number }>;
            firstKill: Array<{ value: boolean; percentage: number }>;
        }>;
        game: {
            won: Array<{ value: boolean; percentage: number }>;
        };
    };
}

export const OracleService = {
    /**
     * Fetch real team stats for scenario analysis
     */
    fetchTeamWinRates: async (teamId: string): Promise<{ gameWinRate: number; roundWinRate: number; firstKillWinBonus: number }> => {
        try {
            const data = await gridStatsClient.request<SegmentStatsResponse>(GET_SEGMENT_STATS_QUERY, {
                teamId,
                timeWindow: "LAST_3_MONTHS"
            });

            if (!data?.teamStatistics) {
                return { gameWinRate: 0.5, roundWinRate: 0.5, firstKillWinBonus: 0.15 };
            }

            const stats = data.teamStatistics;

            // Get game-level win rate
            const gameWinData = stats.game.won?.find(w => w.value === true);
            const gameWinRate = gameWinData ? gameWinData.percentage / 100 : 0.5;

            // Get round/segment win rate (if available)
            const roundStats = stats.segment?.find(s => s.type === "round" || s.type === "half");
            const roundWinData = roundStats?.won?.find(w => w.value === true);
            const roundWinRate = roundWinData ? roundWinData.percentage / 100 : gameWinRate;

            // Calculate first kill win bonus (how much win rate increases with first blood)
            const firstKillData = roundStats?.firstKill?.find(f => f.value === true);
            const firstKillWinBonus = firstKillData ? (firstKillData.percentage / 100) * 0.3 : 0.15;

            return { gameWinRate, roundWinRate, firstKillWinBonus };

        } catch (error) {
            console.warn("[OracleService] Failed to fetch team stats:", error);
            return { gameWinRate: 0.5, roundWinRate: 0.5, firstKillWinBonus: 0.15 };
        }
    },

    /**
     * Calculate Win Probability for a hypothetical scenario
     * Uses real GRID data when teamId is provided
     */
    predictOutcome: async (scenario: OracleScenario): Promise<OraclePrediction> => {
        const { playersAliveTeam, playersAliveEnemy, bombPlanted, timeRemaining, economyTeam, economyEnemy, teamId } = scenario.context;

        // Fetch real stats if teamId provided
        let baseWinRate = 0.5;
        let firstKillBonus = 0.15;

        if (teamId) {
            const stats = await OracleService.fetchTeamWinRates(teamId);
            baseWinRate = stats.roundWinRate;
            firstKillBonus = stats.firstKillWinBonus;
        }

        // Start with team's actual round win rate
        let winProb = baseWinRate;

        // 1. Man Advantage Impact (each player diff = ~15%)
        const playerDiff = playersAliveTeam - playersAliveEnemy;
        winProb += (playerDiff * 0.15);

        // 2. Bomb Planted (Retake difficulty)
        if (bombPlanted) {
            winProb -= 0.25;
            if (timeRemaining < 20) winProb -= 0.15;
            if (timeRemaining < 10) winProb -= 0.10;
        }

        // 3. Economy Advantage
        const econDiff = economyTeam - economyEnemy;
        if (econDiff > 10000) winProb += 0.10;
        else if (econDiff < -10000) winProb -= 0.10;

        // 4. First Kill Correlation (if we have the advantage)
        if (playerDiff > 0) {
            winProb += firstKillBonus;
        }

        // Clamp 5-95%
        winProb = Math.max(0.05, Math.min(0.95, winProb));

        // Generate recommendation
        let recommendation: OraclePrediction["recommendation"] = "Retake";
        let reasoning = "";
        const confidence = teamId ? 0.85 : 0.70; // Higher confidence with real data

        if (winProb < 0.20) {
            recommendation = "Save";
            reasoning = `Win probability only ${(winProb * 100).toFixed(0)}%. Preserving equipment ($${playersAliveTeam * 2900} value) is the optimal play.`;
        } else if (winProb < 0.35 && bombPlanted) {
            recommendation = "Save";
            reasoning = `Low retake success (${(winProb * 100).toFixed(0)}%). Time pressure and player disadvantage make saving optimal.`;
        } else if (winProb > 0.65) {
            recommendation = bombPlanted ? "Retake" : "Push";
            reasoning = `Strong advantage (${(winProb * 100).toFixed(0)}%). Man advantage overrides positional disadvantage.`;
        } else if (!bombPlanted && economyTeam < 15000) {
            recommendation = "Eco";
            reasoning = `Low economy suggests eco round. Save for better buy next round.`;
        } else if (!bombPlanted && economyTeam >= 15000 && winProb > 0.45) {
            recommendation = "Force";
            reasoning = `Sufficient economy for force buy (${(winProb * 100).toFixed(0)}% win chance).`;
        } else {
            recommendation = "Retake";
            reasoning = `Coinflip scenario (${(winProb * 100).toFixed(0)}%). Outcome depends on execution.`;
        }

        return {
            originalWinRate: baseWinRate,  // Now uses real data!
            hypotheticalWinRate: winProb,
            recommendation,
            confidence,
            reasoning
        };
    },

    /**
     * Get dynamic scenarios based on real team data
     */
    getDemoScenarios: (teamId?: string): OracleScenario[] => [
        {
            id: "s1",
            question: "3v5 Retake with bomb planted - Should we save?",
            context: {
                playersAliveTeam: 3,
                playersAliveEnemy: 5,
                bombPlanted: true,
                timeRemaining: 35,
                economyTeam: 12000,
                economyEnemy: 18000,
                teamId
            }
        },
        {
            id: "s2",
            question: "5v5 Pre-round - Force buy or Eco?",
            context: {
                playersAliveTeam: 5,
                playersAliveEnemy: 5,
                bombPlanted: false,
                timeRemaining: 100,
                economyTeam: 14000,
                economyEnemy: 30000,
                teamId
            }
        },
        {
            id: "s3",
            question: "4v3 Post-plant - Push or Hold?",
            context: {
                playersAliveTeam: 4,
                playersAliveEnemy: 3,
                bombPlanted: true,
                timeRemaining: 45,
                economyTeam: 20000,
                economyEnemy: 15000,
                teamId
            }
        },
        {
            id: "s4",
            question: "2v2 Clutch - What's our actual win %?",
            context: {
                playersAliveTeam: 2,
                playersAliveEnemy: 2,
                bombPlanted: true,
                timeRemaining: 25,
                economyTeam: 8000,
                economyEnemy: 8000,
                teamId
            }
        }
    ]
};
