
import { gridStatsClient, GET_TEAM_STATS_QUERY, GET_TEAM_STATS_QUERY_VAL, GET_TEAM_STATS_QUERY_GENERIC, TeamStatsResponse, CharacterOccurrence, ObjectiveStat } from "./grid-client";

export interface ChampionPoolEntry {
    name: string;
    pickCount: number;
    pickRate: number;
}

export interface ObjectiveControl {
    type: string;
    avgCount: number;
    firstRate?: number; // % of games they got first
}

export interface HowToWin {
    title: string;
    strategy: string;
    confidence: "High" | "Medium" | "Low";
}

export interface ScoutingReport {
    teamId: string;
    identity: string;
    winRate: number;
    avgKills: number;
    avgDeaths: number;
    economyRating: "Excellent" | "Good" | "Poor";
    insights: string[];
    recentForm: "Hot" | "Mixed" | "Cold";
    // "How to Win" counter-strategies
    howToWin: HowToWin[];
    // LoL-specific fields
    visionScore?: number;
    forwardPercentage?: number;
    baronEfficiency?: number;
    firstBloodRate?: number;
    winStreak?: { current: number; max: number };
    championPool?: ChampionPoolEntry[];
    objectiveControl?: ObjectiveControl[];
}

export const ScoutingService = {
    generateReport: async (teamId: string, game: string = "lol"): Promise<ScoutingReport | null> => {
        try {
            // Select appropriate query based on game
            let query = GET_TEAM_STATS_QUERY; // Default to LoL
            if (game === "valorant") query = GET_TEAM_STATS_QUERY_VAL;
            else if (['cs2', 'dota2', 'pubg'].includes(game)) query = GET_TEAM_STATS_QUERY_GENERIC;

            const data = await gridStatsClient.request<TeamStatsResponse>(query, {
                teamId: teamId,
                timeWindow: "LAST_3_MONTHS"
            });

            if (!data || !data.teamStatistics) return null;

            const stats = data.teamStatistics;
            const seriesCount = stats.series.count;

            // Get win data from game.won or game.wins
            const gameWon = stats.game.won || stats.game.wins;
            const winData = gameWon?.find(w => w.value === true);
            const winRate = winData ? winData.percentage : 0;
            const winStreak = winData?.streak;

            // Use GAME stats for averages, fallback to calculated if missing
            // stats.game.kills/deaths are GenericIntStat
            const avgKills = (stats.game as any).kills?.avg ?? ((stats.series.kills.sum ?? 0) / Math.max(1, stats.game.count));
            const avgDeaths = (stats.game as any).deaths?.avg ?? ((stats.series.deaths.sum ?? 0) / Math.max(1, stats.game.count));
            const kdRatio = avgDeaths > 0 ? avgKills / avgDeaths : avgKills;

            // First Blood Rate (Series level, usually available)
            const firstKillData = stats.series.firstKill?.find(f => f.value === true);
            const firstBloodRate = firstKillData?.percentage;

            // LoL-Specific Stats (Safely access)
            const visionScore = (stats.game as any).visionScore?.avg;
            const forwardPercentage = (stats.game as any).forwardPercentage?.avg;
            const baronEfficiency = (stats.game as any).baronPowerPlay?.avg;

            // Champion Pool
            const championPool: ChampionPoolEntry[] = (stats.game.players?.characters || [])
                .map((c: CharacterOccurrence) => ({
                    name: c.character.name,
                    pickCount: c.count,
                    pickRate: c.percentage
                }))
                .sort((a, b) => b.pickCount - a.pickCount)
                .slice(0, 10);

            // Objective Control
            const objectiveControl: ObjectiveControl[] = (stats.game.objectives || [])
                .filter((o: ObjectiveStat) => ['Dragon', 'Baron_Nashor', 'Tower'].some(t => o.type.includes(t) || o.type === 'destroyTower'))
                .map((o: ObjectiveStat) => ({
                    type: o.type,
                    avgCount: o.completionCount.avg,
                    firstRate: o.completedFirst?.find(f => f.value === true)?.percentage
                }));

            // Enhanced Identity Synthesis
            let identity = "Balanced Standard";
            if (avgKills > 15 && avgDeaths > 15) identity = "Bloody Skirmishers";
            if (kdRatio > 1.5 && avgDeaths < 10) identity = "Disciplined Macro";
            if (winRate > 65) identity = "Dominant Force";
            if (winRate < 35) identity = "Struggling Underdogs";
            if (visionScore && visionScore > 350) identity = "Vision Masters";
            if (forwardPercentage && forwardPercentage > 35) identity = "Aggressive Pressure";
            if (baronEfficiency && baronEfficiency > 5000) identity = "Baron Specialists";

            // Economy Rating
            const economyRating = kdRatio > 1.1 ? "Excellent" : kdRatio > 0.9 ? "Good" : "Poor";

            // Enhanced Insights
            const insights: string[] = [];

            if (winRate > 60) insights.push(`High win confidence (${winRate.toFixed(0)}%). They punish mistakes heavily.`);
            else if (winRate < 40) insights.push(`Struggling to close games (${winRate.toFixed(0)}% WR). Exploitable in late game.`);

            if (avgKills > 40) insights.push(`Extremely bloody games (Avg ${avgKills.toFixed(0)} kills). Expect constant fighting.`);

            if (firstBloodRate !== undefined) {
                if (firstBloodRate > 50) insights.push(`Strong early game (${firstBloodRate.toFixed(0)}% First Blood). Contest level 1.`);
                else if (firstBloodRate < 30) insights.push(`Weak early game (${firstBloodRate.toFixed(0)}% FB). Pressure them early.`);
            }

            if (visionScore !== undefined) {
                if (visionScore > 350) insights.push(`Excellent vision control (${visionScore.toFixed(0)} avg). Hard to catch off-guard.`);
                else if (visionScore < 250) insights.push(`Poor vision control (${visionScore.toFixed(0)} avg). Exploit flanks and fog.`);
            }

            if (baronEfficiency !== undefined) {
                if (baronEfficiency > 4000) insights.push(`Strong Baron plays (${(baronEfficiency / 1000).toFixed(1)}k gold avg). Don't give free Barons.`);
                else if (baronEfficiency < 2000) insights.push(`Inefficient Baron plays (${(baronEfficiency / 1000).toFixed(1)}k gold). Contest their Barons.`);
            }

            if (winStreak && winStreak.current >= 3) {
                insights.push(`Currently on a ${winStreak.current}-game win streak. High confidence momentum.`);
            }

            // Form based on win rate and streak
            let recentForm: "Hot" | "Mixed" | "Cold" = winRate > 60 ? "Hot" : winRate > 40 ? "Mixed" : "Cold";
            if (winStreak && winStreak.current >= 4) recentForm = "Hot";
            if (winStreak && winStreak.current === 0 && winRate < 50) recentForm = "Cold";

            // Generate "How to Win" counter-strategies
            const howToWin: HowToWin[] = [];

            if (firstBloodRate !== undefined && firstBloodRate < 35) {
                howToWin.push({
                    title: "Dominate Early Game",
                    strategy: `Opponent has only ${firstBloodRate.toFixed(0)}% first blood rate. Pick early game junglers (Lee Sin, Elise) and invade aggressively. Snowball from level 2.`,
                    confidence: "High"
                });
            }

            if (visionScore !== undefined && visionScore < 280) {
                howToWin.push({
                    title: "Exploit Vision Deficit",
                    strategy: `Vision score of ${visionScore.toFixed(0)} is below average. Use flanking champions (Zac, Fiddlesticks) and punish their lack of information.`,
                    confidence: "High"
                });
            }

            if (baronEfficiency !== undefined && baronEfficiency < 2500) {
                howToWin.push({
                    title: "Contest Baron Aggressively",
                    strategy: `They convert only ${(baronEfficiency / 1000).toFixed(1)}k gold per Baron. Force 50/50 smite fights - their Baron execution is weak.`,
                    confidence: "Medium"
                });
            }

            if (winRate < 45) {
                howToWin.push({
                    title: "Force Late Game Scaling",
                    strategy: `With ${winRate.toFixed(0)}% win rate, they struggle to close games. Draft scaling comps and survive to 25+ minutes.`,
                    confidence: "Medium"
                });
            }

            if (championPool && championPool.length > 0) {
                const topPick = championPool[0];
                if (topPick.pickRate > 40) {
                    howToWin.push({
                        title: "Target Ban Strategy",
                        strategy: `Ban ${topPick.name} (${topPick.pickRate.toFixed(0)}% pick rate). This is their signature pick - removing it tilts draft in your favor.`,
                        confidence: "High"
                    });
                }
            }

            if (howToWin.length === 0) {
                howToWin.push({
                    title: "Play Your Game",
                    strategy: "No obvious exploits detected. Focus on solid fundamentals and your own win conditions.",
                    confidence: "Low"
                });
            }

            return {
                teamId,
                identity,
                winRate,
                avgKills,
                avgDeaths,
                economyRating,
                insights,
                recentForm,
                howToWin,
                visionScore,
                forwardPercentage,
                baronEfficiency,
                firstBloodRate,
                winStreak: winStreak ? { current: winStreak.current, max: winStreak.max } : undefined,
                championPool,
                objectiveControl
            };

        } catch (error) {
            console.error("[ScoutingService] Failed to generate report:", error);
            return null;
        }
    }
};
