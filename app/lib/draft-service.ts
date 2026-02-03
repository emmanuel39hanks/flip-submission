
import { ScoutingService, ChampionPoolEntry } from "./scout-service";

export type DraftSide = "BLUE" | "RED";
export type DraftPhase = "BAN" | "PICK";

export interface DraftState {
    blueBans: string[];
    redBans: string[];
    bluePicks: string[];
    redPicks: string[];
    activeSide: DraftSide;
    phase: DraftPhase;
    turnIndex: number;
}

export interface Recommendation {
    champion: string;
    score: number;
    reason: string;
    type: "SYNERGY" | "COUNTER" | "COMFORT" | "VITAL" | "META";
}

// Extended Knowledge Base - will be enhanced by real team data
const BASE_SYNERGIES: Record<string, string[]> = {
    "Ashe": ["Braum", "Leona", "Zyra", "Seraphine"],
    "Jinx": ["Lulu", "Thresh", "Tahm Kench"],
    "Kaisa": ["Nautilus", "Rell", "Leona"],
    "Yasuo": ["Malphite", "Diana", "Yone", "Gragas"],
    "Orianna": ["Malphite", "Jarvan IV", "Zac"],
    "Rumble": ["Miss Fortune", "Yasuo", "Jarvan IV"],
    "Galio": ["Camille", "Lee Sin", "Talon"],
    "Seraphine": ["Senna", "Ashe", "Jhin"]
};

const BASE_COUNTERS: Record<string, string[]> = {
    "Zed": ["Lissandra", "Malzahar", "Galio"],
    "Renekton": ["Gnar", "Kennen", "Quinn"],
    "Blitzcrank": ["Morgana", "Ezreal", "Sivir"],
    "Yasuo": ["Malphite", "Rammus", "Annie"],
    "Kayn": ["Lee Sin", "Elise", "Kindred"],
    "Akali": ["Galio", "Lissandra", "Malzahar"]
};

// Standard Tournament Draft Turn Order
const TURN_ORDER: { side: DraftSide, type: DraftPhase }[] = [
    { side: "BLUE", type: "BAN" }, { side: "RED", type: "BAN" },
    { side: "BLUE", type: "BAN" }, { side: "RED", type: "BAN" },
    { side: "BLUE", type: "BAN" }, { side: "RED", type: "BAN" },
    { side: "BLUE", type: "PICK" }, { side: "RED", type: "PICK" },
    { side: "RED", type: "PICK" }, { side: "BLUE", type: "PICK" },
    { side: "BLUE", type: "PICK" }, { side: "RED", type: "PICK" },
    { side: "RED", type: "BAN" }, { side: "BLUE", type: "BAN" },
    { side: "RED", type: "BAN" }, { side: "BLUE", type: "BAN" },
    { side: "RED", type: "PICK" }, { side: "BLUE", type: "PICK" },
    { side: "BLUE", type: "PICK" }, { side: "RED", type: "PICK" }
];

export const DraftService = {
    initialState: (): DraftState => ({
        blueBans: [], redBans: [], bluePicks: [], redPicks: [],
        activeSide: "BLUE", phase: "BAN", turnIndex: 0
    }),

    nextTurn: (currentState: DraftState, selection: string): DraftState => {
        const next = { ...currentState };
        const turn = TURN_ORDER[next.turnIndex];

        if (turn.type === "BAN") {
            if (turn.side === "BLUE") next.blueBans = [...next.blueBans, selection];
            else next.redBans = [...next.redBans, selection];
        } else {
            if (turn.side === "BLUE") next.bluePicks = [...next.bluePicks, selection];
            else next.redPicks = [...next.redPicks, selection];
        }

        if (next.turnIndex < TURN_ORDER.length - 1) {
            next.turnIndex++;
            next.activeSide = TURN_ORDER[next.turnIndex].side;
            next.phase = TURN_ORDER[next.turnIndex].type;
        }

        return next;
    },

    /**
     * Get intelligent recommendations using real GRID data
     * @param ownTeamId - Your team's ID for fetching comfort picks
     * @param opponentId - Enemy team's ID for targeted bans
     */
    getRecommendations: async (
        state: DraftState,
        mySide: DraftSide,
        opponentId?: string,
        ownTeamId?: string
    ): Promise<Recommendation[]> => {
        const recs: Recommendation[] = [];
        const myPicks = mySide === "BLUE" ? state.bluePicks : state.redPicks;
        const enemyPicks = mySide === "BLUE" ? state.redPicks : state.bluePicks;
        const allPicked = [...state.blueBans, ...state.redBans, ...state.bluePicks, ...state.redPicks];

        // 1. SYNERGY - Based on current picks + knowledge base
        myPicks.forEach(pick => {
            const partners = BASE_SYNERGIES[pick] || [];
            partners.forEach(partner => {
                if (!allPicked.includes(partner)) {
                    recs.push({
                        champion: partner,
                        score: 85,
                        reason: `Strong synergy with ${pick}`,
                        type: "SYNERGY"
                    });
                }
            });
        });

        // 2. COUNTER - Based on enemy picks + knowledge base
        enemyPicks.forEach(pick => {
            const counters = BASE_COUNTERS[pick] || [];
            counters.forEach(counter => {
                if (!allPicked.includes(counter)) {
                    recs.push({
                        champion: counter,
                        score: 90,
                        reason: `Hard counter to enemy ${pick}`,
                        type: "COUNTER"
                    });
                }
            });
        });

        // 3. OWN TEAM COMFORT - Fetch from GRID (if provided)
        if (state.phase === "PICK" && ownTeamId) {
            try {
                const ownReport = await ScoutingService.generateReport(ownTeamId);
                if (ownReport?.championPool?.length) {
                    const comfortPicks = ownReport.championPool
                        .filter(c => !allPicked.includes(c.name))
                        .slice(0, 3);

                    comfortPicks.forEach((champ, idx) => {
                        recs.push({
                            champion: champ.name,
                            score: 88 - (idx * 3),
                            reason: `Team comfort (${champ.pickRate.toFixed(0)}% pick rate, ${champ.pickCount} games)`,
                            type: "COMFORT"
                        });
                    });
                }
            } catch (e) {
                console.warn("[DraftService] Could not fetch own team data", e);
            }
        }

        // 4. OPPONENT BANS - Target their comfort picks (if in ban phase)
        if (state.phase === "BAN" && opponentId) {
            try {
                const report = await ScoutingService.generateReport(opponentId);
                if (report?.championPool?.length) {
                    const topBans = report.championPool
                        .filter(c => !allPicked.includes(c.name))
                        .slice(0, 3);

                    topBans.forEach((champ, idx) => {
                        recs.push({
                            champion: champ.name,
                            score: 95 - (idx * 5),
                            reason: `Enemy comfort (${champ.pickRate.toFixed(0)}% pick rate)`,
                            type: "VITAL"
                        });
                    });

                    // Early game exploit
                    if (report.firstBloodRate !== undefined && report.firstBloodRate < 35) {
                        recs.push({
                            champion: "Lee Sin",
                            score: 82,
                            reason: `Enemy weak early (${report.firstBloodRate.toFixed(0)}% FB). Snowball with aggro jungle.`,
                            type: "COUNTER"
                        });
                    }

                    // Vision exploit
                    if (report.visionScore !== undefined && report.visionScore < 280) {
                        recs.push({
                            champion: "Evelynn",
                            score: 80,
                            reason: `Enemy poor vision (${report.visionScore.toFixed(0)}). Stealth champions effective.`,
                            type: "COUNTER"
                        });
                    }
                }
            } catch (e) {
                console.warn("[DraftService] Could not fetch opponent data", e);
            }
        }

        // 5. META FALLBACK - if no specific recommendations
        if (recs.length < 2) {
            const metaPicks = ["Ornn", "Maokai", "Azir", "Nautilus", "Jhin"];
            metaPicks.forEach((champ, idx) => {
                if (!allPicked.includes(champ)) {
                    recs.push({
                        champion: champ,
                        score: 70 - idx,
                        reason: "Strong meta pick",
                        type: "META"
                    });
                }
            });
        }

        // Dedupe and sort by score
        const seen = new Set<string>();
        return recs
            .filter(r => {
                if (seen.has(r.champion)) return false;
                seen.add(r.champion);
                return true;
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);
    },

    /**
     * Predict win rate using real team data
     */
    predictWinRate: async (
        state: DraftState,
        mySide: DraftSide,
        ownTeamId?: string,
        opponentId?: string
    ): Promise<number> => {
        let winRate = 50;
        const myPicks = mySide === "BLUE" ? state.bluePicks : state.redPicks;
        const enemyPicks = mySide === "BLUE" ? state.redPicks : state.bluePicks;

        // Base synergy bonus
        let synergyCount = 0;
        myPicks.forEach(p1 => {
            myPicks.forEach(p2 => {
                if (BASE_SYNERGIES[p1]?.includes(p2)) synergyCount++;
            });
        });
        winRate += (synergyCount * 2);

        // Counter bonus/penalty
        myPicks.forEach(myKey => {
            enemyPicks.forEach(enemyKey => {
                if (BASE_COUNTERS[enemyKey]?.includes(myKey)) {
                    winRate += 3; // We counter them
                }
                if (BASE_COUNTERS[myKey]?.includes(enemyKey)) {
                    winRate -= 3; // They counter us
                }
            });
        });

        // Integrate real team win rates
        if (ownTeamId) {
            try {
                const ownReport = await ScoutingService.generateReport(ownTeamId);
                if (ownReport?.winRate) {
                    // Adjust towards team's actual win rate
                    winRate = (winRate + ownReport.winRate) / 2;
                }
            } catch (e) {
                // Keep calculated rate
            }
        }

        if (opponentId) {
            try {
                const enemyReport = await ScoutingService.generateReport(opponentId);
                if (enemyReport?.winRate) {
                    // If enemy has high win rate, reduce our prediction
                    if (enemyReport.winRate > 60) winRate -= 5;
                    else if (enemyReport.winRate < 40) winRate += 5;
                }
            } catch (e) {
                // Keep calculated rate
            }
        }

        return Math.min(Math.max(winRate, 20), 80);
    }
};
