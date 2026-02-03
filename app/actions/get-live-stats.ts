'use server'

import { gridService } from "../lib/grid-service";

export async function getLiveGenericSeriesStats(seriesId: string) {
    console.log(`[Server Action] Fetching live stats for series: ${seriesId}`);
    try {
        const data = await gridService.getSeriesStats(seriesId);
        return data;
    } catch (error) {
        console.error("[Server Action] Error fetching live stats:", error);
        return null;
    }
}
