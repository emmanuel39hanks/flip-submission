
import { gridLiveClient, gridStatsClient } from "./grid-client";

export interface MacroAgendaItem {
  category: "Objectives" | "Economy" | "Vision" | "Teamfight";
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
  timestamp?: string;
}

// Query for Live Data Feed - gets current game state
const GET_SERIES_STATE_FOR_MACRO = `
  query GetSeriesStateForMacro($id: ID!) {
    seriesState(id: $id) {
      id
      started
      finished
      teams {
        id
        name
        won
        score
      }
      games {
        id
        sequenceNumber
        started
        finished
        clock {
          currentSeconds
        }
        teams {
          id
          name
          score
          won
          kills
          deaths
          objectives {
            type
          }
          players {
            id
            name
            kills
            deaths
            netWorth
          }
        }
      }
    }
  }
`;

// Query for Stats Feed - gets aggregate stats
const GET_TEAM_GAME_STATS_MACRO = `
  query GetTeamMacroStats($teamId: ID!, $timeWindow: TimeRangeFilter!) {
    teamStatistics(teamId: $teamId, filter: { timeWindow: $timeWindow }) {
      game {
        count
        won { value percentage }
        ... on TeamGameStatisticsLol {
          visionScore { avg }
          baronPowerPlay { avg }
          majorMoneyLead { avg max }
          majorMoneyDeficit { avg max }
          objectives { type completionCount { avg } completedFirst { value percentage } }
        }
      }
    }
  }
`;

interface MacroInsight {
  type: "positive" | "negative" | "neutral";
  category: MacroAgendaItem["category"];
  title: string;
  description: string;
  severity: MacroAgendaItem["severity"];
}

export const MacroService = {
  /**
   * Generate a macro review agenda from a series
   * Uses Live Data Feed for game-specific data or Stats Feed for aggregated insights
   */
  getReviewAgenda: async (seriesId: string, teamId?: string): Promise<MacroAgendaItem[]> => {
    const agenda: MacroAgendaItem[] = [];

    // Try Live Data Feed first for series-specific insights
    try {
      const liveData: any = await gridLiveClient.request(GET_SERIES_STATE_FOR_MACRO, { id: seriesId });

      if (liveData?.seriesState?.games?.length > 0) {
        const games = liveData.seriesState.games;

        games.forEach((game: any, idx: number) => {
          if (!game.teams || game.teams.length < 2) return;

          const team1 = game.teams[0];
          const team2 = game.teams[1];

          // Kill differential
          const killDiff = team1.kills - team2.kills;
          if (Math.abs(killDiff) > 10) {
            const winner = killDiff > 0 ? team1 : team2;
            const loser = killDiff > 0 ? team2 : team1;
            agenda.push({
              category: "Teamfight",
              title: `Kill Differential (Game ${idx + 1})`,
              description: `${winner.name} dominated with ${winner.kills} kills vs ${loser.name}'s ${loser.kills}. ${Math.abs(killDiff)} kill advantage.`,
              severity: Math.abs(killDiff) > 15 ? "high" : "medium"
            });
          }

          // Objective control
          if (game.teams[0].objectives && game.teams[1].objectives) {
            // Objectives is usually a list of events in SeriesState, so we count the length
            const t1Obj = game.teams[0].objectives.length;
            const t2Obj = game.teams[1].objectives.length;
            const objDiff = t1Obj - t2Obj;

            if (Math.abs(objDiff) >= 3) {
              const winner = objDiff > 0 ? team1 : team2;
              agenda.push({
                category: "Objectives",
                title: `Objective Control (Game ${idx + 1})`,
                description: `${winner.name} secured ${Math.max(t1Obj, t2Obj)} objectives. Map control clearly favored.`,
                severity: Math.abs(objDiff) >= 5 ? "high" : "medium"
              });
            }
          }

          // Net Worth analysis from players
          // Collect players from both teams
          const allPlayers = [...(team1.players || []), ...(team2.players || [])];

          if (allPlayers.length > 0) {
            const teams = new Map<string, number>();
            allPlayers.forEach((p: any) => {
              teams.set(p.teamId, (teams.get(p.teamId) || 0) + (p.netWorth || 0));
            });

            const netWorths = Array.from(teams.entries());
            if (netWorths.length === 2) {
              const [t1Id, t1Worth] = netWorths[0];
              const [t2Id, t2Worth] = netWorths[1];
              const goldDiff = Math.abs(t1Worth - t2Worth);

              if (goldDiff > 5000) {
                const ahead = t1Worth > t2Worth ? team1 : team2;
                agenda.push({
                  category: "Economy",
                  title: `Gold Advantage (Game ${idx + 1})`,
                  description: `${ahead.name} held ${(goldDiff / 1000).toFixed(1)}k gold lead. Economy snowball detected.`,
                  severity: goldDiff > 10000 ? "high" : "medium"
                });
              }
            }
          }
        });
      }
    } catch (e) {
      console.warn("[MacroService] Live data unavailable, using stats fallback:", e);
    }

    // If no live data insights, try Stats Feed for aggregate insights
    if (agenda.length === 0 && teamId) {
      try {
        const statsData: any = await gridStatsClient.request(GET_TEAM_GAME_STATS_MACRO, {
          teamId,
          timeWindow: "LAST_3_MONTHS"
        });

        const game = statsData?.teamStatistics?.game;
        if (game) {
          // Win rate insight
          const winData = game.won?.find((w: any) => w.value === true);
          if (winData) {
            if (winData.percentage < 45) {
              agenda.push({
                category: "Teamfight",
                title: "Recent Performance Concern",
                description: `Team has ${winData.percentage.toFixed(0)}% win rate in last 3 months. Patterns need review.`,
                severity: "high"
              });
            }
          }

          // Vision insight
          if (game.visionScore?.avg) {
            if (game.visionScore.avg < 280) {
              agenda.push({
                category: "Vision",
                title: "Vision Control Pattern",
                description: `Average vision score of ${game.visionScore.avg.toFixed(0)} is below competitive benchmark (300+).`,
                severity: "medium"
              });
            }
          }

          // Baron efficiency
          if (game.baronPowerPlay?.avg) {
            if (game.baronPowerPlay.avg < 2500) {
              agenda.push({
                category: "Objectives",
                title: "Baron Conversion Rate",
                description: `Averaging ${(game.baronPowerPlay.avg / 1000).toFixed(1)}k gold per Baron. Below efficient threshold (3k+).`,
                severity: "medium"
              });
            }
          }

          // First objective insights
          if (game.objectives) {
            const drakeFirst = game.objectives.find((o: any) => o.type === "Dragon")?.completedFirst?.find((f: any) => f.value === true);
            if (drakeFirst && drakeFirst.percentage < 40) {
              agenda.push({
                category: "Objectives",
                title: "Early Drake Priority",
                description: `Only ${drakeFirst.percentage.toFixed(0)}% first drake rate. Early game objective priority needs improvement.`,
                severity: "medium"
              });
            }
          }
        }
      } catch (e) {
        console.warn("[MacroService] Stats data unavailable:", e);
      }
    }

    // Default insight if nothing found
    // Removed to allow UI to handle empty state gracefully
    // if (agenda.length === 0) { ... }

    return agenda;
  }
};
