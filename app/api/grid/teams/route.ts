import { NextResponse } from "next/server";
import { searchTeams, getRecentTeams } from "@/app/lib/grid-central-client";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    try {
        if (query && query.length >= 2) {
            // Search mode
            // Search is handled via server action now mostly, but if this API is used:
            // We should ideally update searchTeams here too, but NewReportPage uses server action for search
            // This API is mainly used for 'recent' teams in the UI
            const teams = await searchTeams(query);
            return NextResponse.json({ teams, source: "search" });
        } else {
            // Browse mode - return recent teams, optionally filtered by game
            const game = searchParams.get("game") || undefined;
            const teams = await getRecentTeams(game);
            return NextResponse.json({ teams, source: "recent" });
        }
    } catch (error: any) {
        console.error("[API/grid/teams] Error:", error);
        return NextResponse.json(
            { error: "Failed to fetch teams", details: error.message },
            { status: 500 }
        );
    }
}
