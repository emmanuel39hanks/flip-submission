import { GraphQLClient } from "graphql-request";

const GRID_API_KEY = "JZ6HXLPeZGPZ2xqJlq2muwvStUUaNlko7pIfcB8s";

// Endpoints
const CENTRAL_DATA_ENDPOINT = "https://api-op.grid.gg/central-data/graphql";
const LIVE_DATA_ENDPOINT = "https://api-op.grid.gg/live-data-feed/series-state/graphql";
const STATS_FEED_ENDPOINT = "https://api-op.grid.gg/statistics-feed/graphql";

if (!GRID_API_KEY) {
  console.warn("GRID_API_KEY is not set in environment variables. Real data fetching will fail.");
}

const createClient = (endpoint: string) => {
  return new GraphQLClient(endpoint, {
    headers: {
      "x-api-key": GRID_API_KEY || "",
    },
  });
};

export const gridCentralClient = createClient(CENTRAL_DATA_ENDPOINT);
export const gridLiveClient = createClient(LIVE_DATA_ENDPOINT);
export const gridStatsClient = createClient(STATS_FEED_ENDPOINT);

// --- Types ---

export interface AggregateFloatStat {
  sum?: number;
  min?: number;
  max?: number;
  avg: number;
}

export interface AggregateIntStat {
  sum?: number;
  min?: number;
  max?: number;
  avg: number;
}

export interface BooleanOccurrence {
  value: boolean;
  count: number;
  percentage: number;
  streak?: { min: number; max: number; current: number };
}

export interface ObjectiveStat {
  type: string;
  completionCount: AggregateIntStat;
  completedFirst?: BooleanOccurrence[];
}

export interface CharacterOccurrence {
  character: { id: string; name: string };
  count: number;
  percentage: number;
}

export interface TeamStatsResponse {
  teamStatistics: {
    series: {
      count: number;
      kills: AggregateIntStat;
      deaths: AggregateIntStat;
      won?: BooleanOccurrence[];
      firstKill?: BooleanOccurrence[];
    };
    game: {
      count: number;
      wins?: BooleanOccurrence[];
      won?: BooleanOccurrence[];
      netWorth?: AggregateIntStat;
      // LoL-specific fields
      visionScore?: AggregateFloatStat;
      forwardPercentage?: AggregateFloatStat;
      baronPowerPlay?: AggregateIntStat;
      damageDealt?: AggregateIntStat;
      objectives?: ObjectiveStat[];
      players?: {
        characters?: CharacterOccurrence[];
      };
    };
  };
}

// --- Queries ---

export const SEARCH_TEAMS_QUERY = `
  query SearchTeams($query: String!) {
    allTeams(filter: { name: { contains: $query } }) {
      edges {
        node {
          id
          name
          acronym
          logoUrl
        }
      }
    }
  }
`;

export const GET_TEAM_STATS_QUERY_LOL = `
  query GetTeamStatsLol($teamId: ID!, $timeWindow: TimeRangeFilter!) {
    teamStatistics(teamId: $teamId, filter: { timeWindow: $timeWindow }) {
      series {
        count
        kills { sum avg min max }
        deaths { sum avg }
        won { value percentage streak { current max } }
        firstKill { value percentage }
      }
      game {
        count
        won { value count percentage streak { current max } }
        kills { sum avg }
        deaths { sum avg }
        netWorth { sum avg }
        ... on TeamGameStatisticsLol {
          visionScore { avg }
          forwardPercentage { avg }
          baronPowerPlay { avg sum }
          damageDealt { avg }
          objectives { type completionCount { avg } completedFirst { value percentage } }
          players { characters { character { id name } count percentage } }
        }
      }
    }
  }
`;

export const GET_TEAM_STATS_QUERY_VAL = `
  query GetTeamStatsVal($teamId: ID!, $timeWindow: TimeRangeFilter!) {
    teamStatistics(teamId: $teamId, filter: { timeWindow: $timeWindow }) {
      series {
        count
        kills { sum avg min max }
        deaths { sum avg }
        won { value percentage streak { current max } }
      }
      game {
        count
        won { value count percentage streak { current max } }
        kills { sum avg }
        deaths { sum avg }
        netWorth { sum avg }
        ... on TeamGameStatisticsVal {
          inventoryValue { avg }
          money { avg }
        }
      }
    }
  }
`;

export const GET_TEAM_STATS_QUERY_GENERIC = `
  query GetTeamStatsGeneric($teamId: ID!, $timeWindow: TimeRangeFilter!) {
    teamStatistics(teamId: $teamId, filter: { timeWindow: $timeWindow }) {
      series {
        count
        kills { sum avg min max }
        deaths { sum avg }
        won { value percentage streak { current max } }
      }
      game {
        count
        won { value count percentage streak { current max } }
        kills { sum avg }
        deaths { sum avg }
        netWorth { sum avg }
      }
    }
  }
`;

// Default alias for backward compatibility (points to LoL for now, but should be avoided)
export const GET_TEAM_STATS_QUERY = GET_TEAM_STATS_QUERY_LOL;

export const GET_SERIES_STATE_QUERY = `
  query GetSeriesState($seriesId: ID!) {
    seriesState(id: $seriesId) {
      id
      started
      finished
      valid
      games {
        id
        status
        map {
          name
        }
        teams {
            id
            name
            score
            won
            players {
                id
                name
                kills
                deaths
                assists
                netWorth
                money
                rating
            }
        }
      }
      teams {
        id
        name
        won
      }
      score {
         teams {
            teamId
            score
         }
      }
    }
  }
`;

export const GET_TEAM_HISTORY_QUERY = `
  query GetTeamHistory($teamId: ID!) {
    allSeries(
      filter: { teamIds: [$teamId] }
      first: 5
      orderBy: START_DATE_DESC
    ) {
      edges {
        node {
          id
          start
        }
      }
    }
  }
`;
