import { NextResponse } from "next/server";
import { gridService } from "@/app/lib/grid-service";
import { aiAnalyst } from "@/app/lib/ai-analyst";
import { prisma } from "@/app/lib/prisma";

// Allow lengthy operations (since we have sleeps and AI calls)
export const maxDuration = 60;

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { teamId, reportId } = body;

        if (!teamId) {
            return NextResponse.json({ error: "Team ID is required" }, { status: 400 });
        }

        console.log(`[API] Analyze request for Team ID: ${teamId}, Report ID: ${reportId}`);

        // 1. Fetch Deep Data from GRID
        const teamData = await gridService.getDeepTeamData(teamId);

        if (!teamData.stats && !teamData.roster.length) {
            return NextResponse.json({ error: "No significant data found for this team." }, { status: 404 });
        }

        // 2. Perform AI Analysis
        const analysis = await aiAnalyst.analyzeTeamData(teamData);

        // 3. Persist to DB if reportId is provided
        if (reportId) {
            await prisma.report.update({
                where: { id: reportId },
                data: {
                    aiAnalysis: analysis, // Save the raw markdown/string
                    dataFetchedAt: new Date()
                }
            });
        }

        // 4. Return Combined Result
        return NextResponse.json({
            data: teamData,
            analysis: analysis
        });

    } catch (error: any) {
        console.error("[API] Error in /api/analyze:", error);
        return NextResponse.json(
            { error: "Internal Server Error", details: error.message },
            { status: 500 }
        );
    }
}
