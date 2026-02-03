
import { gridStatsClient } from "./grid-client";

export interface Insight {
    type: "efficiency" | "aggression" | "survival" | "impact";
    title: string;
    description: string;
    action: string;
    score: number;
    severity: "low" | "medium" | "high" | "critical";
    dataPoint: string;
}

// Query to get player-specific first kill correlation
const GET_PLAYER_FIRST_KILL_QUERY = `
  query GetPlayerFirstKill($playerId: ID!, $timeWindow: TimeRangeFilter!) {
    playerStatistics(playerId: $playerId, filter: { timeWindow: $timeWindow }) {
      series {
        count
        won { value percentage }
        firstKill { value percentage }
        kills { avg }
        deaths { avg }
      }
      game {
        count
        won { value percentage }
        kills { avg }
        deaths { avg }
        ... on PlayerGameStatisticsLol {
          visionScore { avg }
          damageDealt { avg }
        }
      }
    }
  }
`;

interface PlayerStatsResponse {
    playerStatistics: {
        series: {
            count: number;
            won: Array<{ value: boolean; percentage: number }>;
            firstKill: Array<{ value: boolean; percentage: number }>;
            kills: { avg: number };
            deaths: { avg: number };
        };
        game: {
            count: number;
            won: Array<{ value: boolean; percentage: number }>;
            kills: { avg: number };
            deaths: { avg: number };
            visionScore?: { avg: number };
            damageDealt?: { avg: number };
        };
    };
}

export const InsightEngine = {
    /**
     * Fetch real player stats from GRID and generate insights
     */
    fetchPlayerInsights: async (playerId: string): Promise<Insight[]> => {
        try {
            const data = await gridStatsClient.request<PlayerStatsResponse>(GET_PLAYER_FIRST_KILL_QUERY, {
                playerId,
                timeWindow: "LAST_3_MONTHS"
            });

            if (!data?.playerStatistics) return [];

            const stats = data.playerStatistics;
            const insights: Insight[] = [];

            // 1. First Kill Impact Analysis (REAL DATA!)
            const fbData = stats.series.firstKill?.find(f => f.value === true);
            const winData = stats.series.won?.find(w => w.value === true);

            if (fbData && winData) {
                // Calculate first blood impact on win rate
                // Base win rate vs win rate when getting first blood
                const fbRate = fbData.percentage;
                const winRate = winData.percentage;

                if (fbRate > 40) {
                    insights.push({
                        type: "aggression",
                        title: "Opening Duelist",
                        description: `Gets first blood in ${fbRate.toFixed(0)}% of games. Strong early aggression profile.`,
                        action: "Enable early skirmishes and play aggressive defaults.",
                        score: 90,
                        severity: "low",
                        dataPoint: `${fbRate.toFixed(0)}% FB Rate`
                    });
                } else if (fbRate < 20) {
                    // Low first blood rate - calculate death impact
                    const fbDeathRate = 100 - fbRate;
                    insights.push({
                        type: "survival",
                        title: "Opening Duel Vulnerability",
                        description: `Team win rate impacted when this player dies first. Gets first blood only ${fbRate.toFixed(0)}% of games.`,
                        action: "Position a re-fragger within trading distance early.",
                        score: 85,
                        severity: "high",
                        dataPoint: `${fbRate.toFixed(0)}% FB Rate`
                    });
                }
            }

            // 2. Death Rate Analysis
            const kd = stats.game.kills.avg / Math.max(1, stats.game.deaths.avg);
            const deathsPerGame = stats.game.deaths.avg;

            if (deathsPerGame > 5) {
                insights.push({
                    type: "survival",
                    title: "High Mortality Rate",
                    description: `Averaging ${deathsPerGame.toFixed(1)} deaths per game. High risk profile.`,
                    action: "Review positioning in early-round disputes. Avoid dry-peeking.",
                    score: 80,
                    severity: deathsPerGame > 7 ? "high" : "medium",
                    dataPoint: `${deathsPerGame.toFixed(1)} Deaths/Game`
                });
            }

            // 3. Vision Control (LoL)
            if (stats.game.visionScore?.avg) {
                const vision = stats.game.visionScore.avg;
                if (vision < 30) {
                    insights.push({
                        type: "survival",
                        title: "Vision Darkness",
                        description: `Critically low vision score (${vision.toFixed(0)} avg). Vulnerable to ganks.`,
                        action: "Prioritize control wards and sweeper usage.",
                        score: 75,
                        severity: "medium",
                        dataPoint: `${vision.toFixed(0)} Vision`
                    });
                } else if (vision > 60) {
                    insights.push({
                        type: "impact",
                        title: "Vision Master",
                        description: `Excellent vision control (${vision.toFixed(0)} avg). Enables team plays.`,
                        action: "Play around this player's information advantage.",
                        score: 85,
                        severity: "low",
                        dataPoint: `${vision.toFixed(0)} Vision`
                    });
                }
            }

            // 4. Kill Efficiency
            if (kd > 0) {
                if (kd > 2.0) {
                    insights.push({
                        type: "efficiency",
                        title: "High Impact Carry",
                        description: `${kd.toFixed(2)} K/D ratio shows strong efficiency.`,
                        action: "Funnel resources to enable this player.",
                        score: 90,
                        severity: "low",
                        dataPoint: `${kd.toFixed(2)} K/D`
                    });
                } else if (kd < 0.8) {
                    insights.push({
                        type: "efficiency",
                        title: "Low Combat Efficiency",
                        description: `${kd.toFixed(2)} K/D ratio indicates struggles in fights.`,
                        action: "Consider shifting resource priority.",
                        score: 70,
                        severity: "medium",
                        dataPoint: `${kd.toFixed(2)} K/D`
                    });
                }
            }

            return insights;

        } catch (error) {
            console.warn("[InsightEngine] Failed to fetch player stats:", error);
            return [];
        }
    },

    /**
     * Analyze a player's performance using provided stats object (fallback for in-memory data)
     */
    analyzePlayer: (player: any, totalRounds: number, teamWon: boolean): Insight[] => {
        const insights: Insight[] = [];

        // Death Rate Analysis
        const deathRate = player.deaths?.sum
            ? (player.deaths.sum / totalRounds)
            : (player.deaths / Math.max(1, totalRounds)) || 0;

        if (deathRate > 0.75) {
            insights.push({
                type: "survival",
                title: "High Mortality Rate",
                description: `${player.name} is dying in ${(deathRate * 100).toFixed(0)}% of rounds.`,
                action: "Review positioning in early-round disputes.",
                score: 85,
                severity: "high",
                dataPoint: `${(deathRate * 100).toFixed(0)}% Death Rate`
            });
        }

        // Vision Control (LoL)
        if (player.visionScore) {
            const vision = player.visionScore.avg || player.visionScore.sum || 0;
            if (vision < 15 && totalRounds > 20) {
                insights.push({
                    type: "survival",
                    title: "Vision Darkness",
                    description: `${player.name} has low Vision Score (${vision.toFixed(0)}).`,
                    action: "Prioritize control wards and sweeper usage.",
                    score: 80,
                    severity: "medium",
                    dataPoint: `${vision.toFixed(0)} Vision Score`
                });
            }
        }

        // First Blood Impact (if data available)
        if (player.firstKill && Array.isArray(player.firstKill)) {
            const fkData = player.firstKill.find((s: any) => s.value === true);
            if (fkData && fkData.count > 3) {
                insights.push({
                    type: "aggression",
                    title: "Opening Duelist",
                    description: `${player.name} secured First Blood ${fkData.count} times.`,
                    action: "Enable aggressive defaults to leverage this strength.",
                    score: 90,
                    severity: "low",
                    dataPoint: `${fkData.count} First Bloods`
                });
            }
        }

        // Damage Efficiency
        const damage = player.damageDealt?.sum || player.damageDealt || 0;
        const gold = player.totalMoneyEarned?.sum || player.money?.sum || player.netWorth?.sum || 1;

        if (damage > 0 && gold > 0) {
            const efficiency = damage / gold;
            if (efficiency < 0.8) {
                insights.push({
                    type: "efficiency",
                    title: "Low Economy Conversion",
                    description: `${player.name} is dealing low damage relative to income.`,
                    action: "Shift farm priority to other carries.",
                    score: 70,
                    severity: "medium",
                    dataPoint: `${efficiency.toFixed(2)} Dmg/Gold`
                });
            }
        }

        return insights;
    },

    /**
     * Generate deep insights from real GRID data - no more hardcoded names!
     */
    generateDeepInsights: async (playerId: string): Promise<Insight[]> => {
        // Fetch real data instead of hardcoding
        return InsightEngine.fetchPlayerInsights(playerId);
    }
};
