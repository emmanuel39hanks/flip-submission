"use server";

import { gridService } from "../lib/grid-service";

/**
 * Server Action to fetch live and upcoming matches from GRID.
 */
export async function getLiveMatches() {
    try {
        const matches = await gridService.getActiveSeries();
        return matches;
    } catch (error) {
        console.error("Failed to fetch live matches:", error);
        return [];
    }
}

/**
 * Server Action to fetch metadata for a single match (stream, title, etc).
 */
export async function getMatchDetails(matchId: string) {
    try {
        const match = await gridService.getSeriesDetails(matchId);
        return match;
    } catch (error) {
        console.error("Failed to fetch match details:", error);
        return null;
    }
}
