import { gridCentralClient, gridLiveClient, gridStatsClient } from "./grid-client";

// Helper for rate limiting
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const RETRY_LIMIT = 3;
const BASE_DELAY = 1000;

// Helper for retrying requests with backoff
async function retryRequest(client: any, query: string, variables: any = {}, retries = 0): Promise<any> {
  try {
    return await client.request(query, variables);
  } catch (error: any) {
    // Parse error message
    const errorMsg = JSON.stringify(error);
    const isRateLimit = errorMsg.includes("ENHANCE_YOUR_CALM") || errorMsg.includes("rate limit") || errorMsg.includes("429");
    const isInternaled = errorMsg.includes("INTERNAL") || errorMsg.includes("500");

    if ((isRateLimit || isInternaled) && retries < RETRY_LIMIT) {
      const delay = BASE_DELAY * Math.pow(2, retries);
      console.warn(`[GridService] Rate limit/Error hit. Retrying in ${delay}ms... (Attempt ${retries + 1}/${RETRY_LIMIT})`);
      await sleep(delay);
      return retryRequest(client, query, variables, retries + 1);
    }
    throw error;
  }
}

// --- Queries (Sophisticated "Hard Coal" Extraction) ---

const QUERY_TEAM_DETAILS = `
  query GetTeamDetails($id: ID!) {
    team(id: $id) {
      id
      name
      logoUrl
      nameShortened
    }
  }
`;

const QUERY_RECENT_SERIES_ID = `
  query GetRecentSeries($teamId: ID!) {
    allSeries(
      first: 5
      filter: { 
        teamIds: { in: [$teamId] }
        types: ESPORTS
      }
      orderBy: StartTimeScheduled
      orderDirection: DESC
    ) {
      edges {
        node {
          id
        }
      }
    }
  }
`;

const QUERY_SERIES_PLAYERS = `
  query GetSeriesPlayers($id: ID!) {
    seriesState(id: $id) {
      id
      games {
        teams {
          id
          players {
            id
            name
          }
        }
      }
    }
  }
`;

const QUERY_PLAYER_STATS = `
  query GetPlayerStats($playerId: ID!) {
    playerStatistics(
      playerId: $playerId, 
      filter: { timeWindow: LAST_3_MONTHS }
    ) {
      series { 
        # Common
        kills { avg }
        deaths { avg }
        killAssistsGiven { avg }

        # Series Specifics
        ... on ValorantPlayerSeriesStatistics { headshots { avg } }
        ... on Cs2PlayerSeriesStatistics { headshots { avg } }
        ... on CsgoPlayerSeriesStatistics { headshots { avg } }
      }
      game {
        # Common
        won { percentage }
        kills { avg }
        deaths { avg }
        netWorth { avg }
        money { avg }
        inventoryValue { avg }
    
        # LoL Specifics
        ... on PlayerGameStatisticsLol {
           damageDealt { avg }
           damageTaken { avg }
           visionScore { avg }
           totalMoneyEarned { avg }
           forwardPercentage { avg }
           experiencePoints { avg }
        }

        # Valorant Specifics
        ... on PlayerGameStatisticsVal {
           damageDealt { avg }
           damageTaken { avg }
        }

        # Dota 2 Specifics
        ... on PlayerGameStatisticsDota {
            experiencePoints { avg }
        }

        # CS2 Specifics
        ... on PlayerGameStatisticsCs2 {
            damageDealt { avg }
            damageTaken { avg }
        }

        # R6 Specifics
        ... on PlayerGameStatisticsR6 {
            damageDealt { avg }
            damageTaken { avg }
            healingDealt { avg }
            healingReceived { avg }
        }
      }
    }
  }
`;

const QUERY_DRAFT_STATE = `
  query GetDraftState($id: ID!) {
    seriesState(id: $id) {
      id
      games {
        id
        map { name }
        draftActions {
          type
          drafter { type }
          draftable { name type }
        }
      }
    }
  }
`;

const QUERY_TEAM_STATS = `
  query GetTeamStats($teamId: ID!) {
    teamStatistics(
      teamId: $teamId, 
      filter: { timeWindow: LAST_3_MONTHS }
    ) {
      series {
        kills { avg }
        deaths { avg }
        won { percentage }
        
        # Series Specifics
        ... on Cs2TeamSeriesStatistics { headshots { avg } }
        ... on CsgoTeamSeriesStatistics { headshots { avg } }
        ... on PubgTeamSeriesStatistics { headshots { avg } }
      }
      game {
        # Common Interface Fields
        won { percentage }
        kills { avg }
        deaths { avg }
        netWorth { avg }
        money { avg }
        inventoryValue { avg }
        
        # LoL Specifics
        ... on TeamGameStatisticsLol {
            damageDealt { avg }
            damageTaken { avg }
            visionScore { avg }
            baronPowerPlay { avg }
            objectives { type completionCount { avg } }
            majorMoneyLead { avg }
            majorMoneyDeficit { avg }
            forwardPercentage { avg }
            experiencePoints { avg }
        }

        # Valorant Specifics
        ... on TeamGameStatisticsVal {
            damageDealt { avg }
            damageTaken { avg }
        }

        # Dota 2 Specifics
        ... on TeamGameStatisticsDota {
            experiencePoints { avg }
        }
        
        # CS2 Specifics
        ... on TeamGameStatisticsCs2 {
             damageDealt { avg }
             damageTaken { avg }
        }

        # R6 Specifics
        ... on TeamGameStatisticsR6 {
            damageDealt { avg }
            damageTaken { avg }
            healingDealt { avg }
            healingReceived { avg }
        }
      }
    }
  }
`;

// --- Service Implementation ---

export const gridService = {
  /**
   * Performs deep data extraction for a team, including:
   * - Details & Logo
   * - Enriched Team Stats (Last 3 Months)
   * - Recent Roster (from latest Series State)
   * - Enriched Player Stats for each roster member
   */
  getDeepTeamData: async (teamId: string) => {
    console.log(`[GridService] Starting deep extraction for Team ID: ${teamId}`);

    // 1. Team Aggregated Stats
    let teamStats = null;
    try {
      const tsResponse: any = await retryRequest(gridStatsClient, QUERY_TEAM_STATS, { teamId });
      teamStats = tsResponse.teamStatistics;
    } catch (error) {
      console.warn(`[GridService] Failed to fetch team stats:`, error);
    }

    await sleep(200); // Small pause

    // 2. Team Details
    let teamDetails = null;
    try {
      const tdResponse: any = await retryRequest(gridCentralClient, QUERY_TEAM_DETAILS, { id: teamId });
      teamDetails = tdResponse.team;
    } catch (error) {
      console.warn(`[GridService] Failed to fetch team details:`, error);
    }

    await sleep(200);

    // 3. Roster Discovery & Draft/Map Data (via recent series + Team Roster)
    let roster: any[] = [];
    let draftProfile: any = {
      maps: {},
      bans: {},
      picks: {}
    };

    try {
      // Use the new proper Roster query provided by user
      const { getTeamRoster } = await import("./grid-central-client");
      const teamRoster = await getTeamRoster(teamId);

      // Map the correct structure (id, name)
      roster = teamRoster.map((p: any) => ({
        id: p.id,
        name: p.name
      }));

      // Still fetch series for Draft/Map DNA
      const sData: any = await retryRequest(gridCentralClient, QUERY_RECENT_SERIES_ID, { teamId });
      const recentSeriesEdges = sData.allSeries.edges || [];

      if (recentSeriesEdges.length > 0) {
        // Iterate through recent series to build Draft/Map DNA
        for (const edge of recentSeriesEdges) {
          const seriesId = edge.node.id;
          await sleep(500); // Increased rate limit kindness

          try {
            const draftData: any = await retryRequest(gridLiveClient, QUERY_DRAFT_STATE, { id: seriesId });
            const games = draftData.seriesState?.games || [];

            games.forEach((g: any) => {
              // Map Stats
              const mapName = g.map?.name;
              if (mapName) {
                draftProfile.maps[mapName] = (draftProfile.maps[mapName] || 0) + 1;
              }

              // Draft Stats (Picks/Bans)
              const actions = g.draftActions || [];
              actions.forEach((action: any) => {
                const name = action.draftable?.name;
                const type = action.type; // 'pick' or 'ban'

                if (name && type) {
                  if (type === 'ban') {
                    draftProfile.bans[name] = (draftProfile.bans[name] || 0) + 1;
                  } else if (type === 'pick') {
                    draftProfile.picks[name] = (draftProfile.picks[name] || 0) + 1;
                  }
                }
              });
            });
          } catch (err: any) {
            // Live client often throws permission denied for older series or non-live ones
            if (!JSON.stringify(err).includes("PERMISSION_DENIED")) {
              console.warn(`Failed to fetch draft for series ${seriesId}`, err);
            }
          }
        }
      }
    } catch (error) {
      console.warn(`[GridService] Failed to fetch roster/data:`, error);
    }

    // 4. Enrich Roster with Player Stats
    const enrichedRoster = [];
    for (const player of roster) {
      await sleep(1000); // Increased throttling to 1s per player to obey 20-40 RPM
      try {
        const pStats: any = await retryRequest(gridStatsClient, QUERY_PLAYER_STATS, { playerId: player.id });
        enrichedRoster.push({
          ...player,
          stats: pStats.playerStatistics
        });
      } catch (error) {
        console.warn(`[GridService] Failed stats for player ${player.name}:`, error);
        enrichedRoster.push(player); // Push basic info even if stats fail
      }
    }

    return {
      team: teamDetails,
      stats: teamStats,
      roster: enrichedRoster,
      draftProfile
    };
  },

  /**
   * Fetches live aggregated stats for a specific series to power Moneyball analytics.
   */
  getSeriesStats: async (seriesId: string) => {
    console.log(`[GridService] Fetching stats for Series: ${seriesId}`);

    // Using Series State Query (Live Feed) to get granular GamePlayerState data
    const query = `
      query GetSeriesMoneyball($seriesId: ID!) {
        seriesState(id: $seriesId) {
          id
          games {
            id
            map { name }
            teams {
                id
                name
                players {
                    id 
                    name 
                    # Common Stats
                    money
                    netWorth
                    kills
                    deaths
                    killAssistsGiven
                    
                    # Fragments for Game-Level granular stats
                    # LoL Specifics
                    ... on GamePlayerStateLol {
                        damageDealt
                        totalMoneyEarned
                        visionScore
                        objectives { type }
                    }
                    # Valorant Specifics
                    ... on GamePlayerStateValorant {
                        damageDealt
                        damageTaken
                    }
                     ... on GamePlayerStateCs2 {
                        damageDealt
                        damageTaken
                    }
                }
            }
          }
        }
      }
    `;

    try {
      // Use Live Client here as this is "seriesState" data, not "series" stats
      const response: any = await retryRequest(gridLiveClient, query, { seriesId });
      return response.seriesState || {};
    } catch (error) {
      console.warn("[GridService] Failed to fetch series stats:", error);
      return [];
    }
  },

  /**
   * Fetches a list of active or recent series for the dashboard.
   */
  getActiveSeries: async () => {
    console.log("[GridService] Finding active series...");

    // Query for recent esports series
    const query = `
      query GetActiveSeries {
        allSeries(
          first: 50
          filter: { 
            types: ESPORTS
          }
          orderBy: StartTimeScheduled
          orderDirection: DESC
        ) {
          edges {
            node {
              id
              title { nameShortened }
              startTimeScheduled
              format { name }
              tournament { name }
              teams {
                baseInfo { id name }
              }
              streams {
                url
              }
              status
            }
          }
        }
      }
    `;

    try {
      // allSeries is a Central Data API query, must use gridCentralClient
      const response: any = await retryRequest(gridCentralClient, query);

      return response.allSeries?.edges.map((edge: any) => edge.node) || [];
    } catch (error) {
      // Fallback for demo if Central API fails or client undefined
      console.warn("[GridService] Failed to get active series, using fallback:", error);
      // Return existing demo data as fallback so UI doesn't break
      return [
        {
          id: "2825123",
          title: { nameShortened: "LoL" },
          startTimeScheduled: new Date().toISOString(),
          teams: [{ baseInfo: { name: "Vivo Keyd Stars" } }, { baseInfo: { name: "FlyQuest" } }],
          tournament: { name: "LTA Cross-Conference" },
          status: "live"
        }
      ];
    }
  },

  /**
   * Fetches metadata for a single series (stream, title, etc).
   */
  getSeriesDetails: async (seriesId: string) => {
    const query = `
      query GetSeriesDetails($id: ID!) {
        series(id: $id) {
          id
          title { nameShortened }
          startTimeScheduled
          streams { url }
          teams {
            baseInfo { id name }
          }
          tournament { name }
        }
      }
    `;
    try {
      const response: any = await retryRequest(gridCentralClient, query, { id: seriesId });
      return response.series;
    } catch (error) {
      console.warn(`[GridService] Failed to fetch details for series ${seriesId}`, error);
      return null;
    }
  }
};
