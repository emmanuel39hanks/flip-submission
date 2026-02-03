/**
 * GRID Central Data Feed Client
 * Used for searching teams, fetching team info, and series lookups
 */

import { GraphQLClient } from "graphql-request";

const GRID_API_KEY = process.env.GRID_API_KEY || "JZ6HXLPeZGPZ2xqJlq2muwvStUUaNlko7pIfcB8s";
const CENTRAL_DATA_ENDPOINT = "https://api-op.grid.gg/central-data/graphql";

const centralClient = new GraphQLClient(CENTRAL_DATA_ENDPOINT, {
  headers: { "x-api-key": GRID_API_KEY },
});

// ============ Types ============

export interface GridTeamInfo {
  id: string;
  name: string;
  nameShortened?: string;
  logoUrl?: string; // Added logoUrl
  externalLinks?: Array<{
    dataProvider: {
      name: string;
    };
  }>;
}

// ============ Queries ============

const GET_TEAM_ROSTER_QUERY = `
  query GetTeamRoster($teamId: ID!) {
    players(filter: { teamIdFilter: { id: $teamId } }) {
      edges {
        node {
          id
          nickname
          title {
            name
          }
        }
      }
    }
  }
`;

// Search directly on the Team entity (filter by name)
const SEARCH_TEAMS_QUERY = `
  query SearchTeams($name: String!) {
    teams(
      first: 20
      filter: { name: { contains: $name } }
    ) {
      edges {
        node {
          id
          name
          nameShortened
          logoUrl
          externalLinks {
             dataProvider {
                 name
             }
          }
        }
      }
    }
  }
`;

const GET_TEAM_BY_ID = `
  query GetTeamById($id: ID!) {
    team(id: $id) {
      id
      name
      nameShortened
      logoUrl
      externalLinks {
         dataProvider {
             name
         }
      }
    }
  }
`;

const GET_ALL_TEAMS_QUERY = `
  query GetAllTeams {
    teams(first: 20) {
      edges {
        node {
          id
          name
          nameShortened
          logoUrl
          externalLinks {
             dataProvider {
                 name
             }
          }
        }
      }
    }
  }
`;

// ============ Service Functions ============

/**
 * Search for teams by name using the direct 'teams' query which includes logos
 */
export async function searchTeams(query: string): Promise<GridTeamInfo[]> {
  try {
    const normalizedQuery = query.trim();

    if (!normalizedQuery || normalizedQuery.length < 2) {
      return [];
    }

    const data: any = await centralClient.request(SEARCH_TEAMS_QUERY, { name: normalizedQuery });
    return data.teams?.edges?.map((e: any) => ({
      id: e.node.id,
      name: e.node.name,
      nameShortened: e.node.nameShortened || undefined,
      logoUrl: e.node.logoUrl || undefined,
      externalLinks: e.node.externalLinks || []
    })) || [];

  } catch (error) {
    console.error("[GridCentralClient] searchTeams error:", error);
    return [];
  }
}

/**
 * Get team info by GRID Team ID
 */
export async function getTeamById(teamId: string): Promise<GridTeamInfo | null> {
  try {
    const data: any = await centralClient.request(GET_TEAM_BY_ID, { id: teamId });

    if (!data.team) return null;

    return {
      id: data.team.id,
      name: data.team.name,
      nameShortened: data.team.nameShortened || undefined,
      logoUrl: data.team.logoUrl || undefined,
      externalLinks: data.team.externalLinks || []
    };
  } catch (error) {
    console.error("[GridCentralClient] getTeamById error:", error);
    return null;
  }
}

/**
 * Get recent teams (fallback to generic fetch if 'recent' logic undefined, 
 * but prioritizing teams with logos).
 */
export async function getRecentTeams(game?: string): Promise<GridTeamInfo[]> {
  try {
    const data: any = await centralClient.request(GET_ALL_TEAMS_QUERY);
    const teams = data.teams?.edges?.map((e: any) => ({
      id: e.node.id,
      name: e.node.name,
      nameShortened: e.node.nameShortened || undefined,
      logoUrl: e.node.logoUrl || undefined,
      externalLinks: e.node.externalLinks || []
    })) || [];

    if (game) {
      const gameLower = game.toLowerCase();
      const targetProvider = gameLower === 'lol' ? 'League of Legends' :
        gameLower === 'valorant' ? 'VALORANT' :
          gameLower === 'cs2' ? 'CS2' : null;

      if (targetProvider) {
        return teams.filter((t: any) =>
          t.externalLinks?.some((link: any) =>
            link.dataProvider?.name === targetProvider
          )
        );
      }
    }

    return teams;
  } catch (error) {
    console.error("[GridCentralClient] getRecentTeams error:", error);
    return [];
  }
}

/**
 * Get team roster (players)
 */
export async function getTeamRoster(teamId: string) {
  try {
    const data: any = await centralClient.request(GET_TEAM_ROSTER_QUERY, { teamId });
    return data.players?.edges?.map((e: any) => ({
      id: e.node.id,
      name: e.node.nickname,
      game: e.node.title?.name
    })) || [];
  } catch (error) {
    console.error("[GridCentralClient] getTeamRoster error:", error);
    return [];
  }
}
