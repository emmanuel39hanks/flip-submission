"use server";

import { prisma } from "@/app/lib/prisma";
import { ScoutingService, ScoutingReport } from "@/app/lib/scout-service";
import { aiAnalyst, AIAnalysisResult } from "@/app/lib/ai-analyst";
import { getTeamById } from "@/app/lib/grid-central-client";
import { revalidatePath } from "next/cache";
import { getSession } from "@/app/lib/auth";

export interface CreateReportInput {
    gridTeamId: string;
    game?: string;
    gridTeamLogoUrl?: string | null;
    // teamId and authorId are now inferred from session
}

// ============ Actions ============

/**
 * Create a new scouting report in "processing" status
 */
export async function createScoutReport(input: CreateReportInput) {
    const session = await getSession();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    const { gridTeamId, game = "lol", gridTeamLogoUrl } = input;
    const authorId = session.user.id;

    // Resolve user's team
    const member = await prisma.member.findFirst({
        where: { userId: authorId },
        select: { teamId: true }
    });

    if (!member) {
        throw new Error("User is not part of a team");
    }
    const teamId = member.teamId;

    // Check if report already exists for this opponent
    const existing = await prisma.report.findFirst({
        where: {
            teamId,
            gridTeamId,
            type: "scout",
        },
    });

    if (existing) {
        return { reportId: existing.id, isNew: false };
    }

    // Get team name from GRID
    const gridTeam = await getTeamById(gridTeamId);
    const teamName = gridTeam?.name || `Team ${gridTeamId}`;

    // Create new report
    const report = await prisma.report.create({
        data: {
            teamId,
            gridTeamId,
            gridTeamName: teamName,
            gridTeamLogoUrl, // Store the logo
            opponent: teamName,
            game,
            type: "scout",
            status: "processing",
            authorId,
        },
    });

    return { reportId: report.id, isNew: true };
}

/**
 * Generate scouting data for a report
 * Fetches from GRID, runs AI analysis, saves to DB
 */
export async function generateScoutingData(reportId: string, focusAreas: string[] = []) {
    try {
        const report = await prisma.report.findUnique({
            where: { id: reportId },
        });

        if (!report) {
            throw new Error("Report not found");
        }

        // Update status to processing
        await prisma.report.update({
            where: { id: reportId },
            data: { status: "processing" },
        });

        // 1. Fetch scouting data from GRID
        console.log(`[Scouting] Generating data for team ${report.gridTeamId} (${report.game})...`);
        const scoutingData = await ScoutingService.generateReport(report.gridTeamId, report.game);

        if (!scoutingData) {
            await prisma.report.update({
                where: { id: reportId },
                data: { status: "failed" },
            });
            throw new Error("Failed to fetch scouting data from GRID");
        }

        // 2. Run AI analysis
        console.log(`[Scouting] Running AI analysis with focus: ${focusAreas}...`);
        const aiResult = await aiAnalyst.analyzeScoutingData(scoutingData, focusAreas);

        // 3. Save to database
        await prisma.report.update({
            where: { id: reportId },
            data: {
                scoutingData: scoutingData as any,
                aiAnalysis: aiResult as any,
                status: "ready",
                analysisVersion: "gpt-4o-2024",
                dataFetchedAt: new Date(),
            },
        });

        revalidatePath(`/console/scout/${report.gridTeamId}`);

        return {
            success: true,
            scoutingData,
            aiAnalysis: aiResult
        };

    } catch (error: any) {
        console.error("[Scouting] Generation failed:", error);

        await prisma.report.update({
            where: { id: reportId },
            data: { status: "failed" },
        }).catch(() => { });

        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Refresh an existing report with new data
 */
export async function refreshReport(reportId: string) {
    return generateScoutingData(reportId);
}

/**
 * Get report by GRID team ID
 */
export async function getReportByGridTeamId(gridTeamId: string, teamId: string) {
    const report = await prisma.report.findFirst({
        where: {
            gridTeamId,
            teamId,
            type: "scout",
        },
        include: {
            author: {
                select: { name: true, email: true },
            },
        },
    });

    return report;
}

/**
 * Get all scouting reports for a team
 */
export async function getTeamReports(teamId: string) {
    const reports = await prisma.report.findMany({
        where: {
            teamId,
            type: "scout",
        },
        orderBy: { updatedAt: "desc" },
        include: {
            author: {
                select: { name: true, email: true },
            },
        },
    });

    return reports;
}

/**
 * Search for teams on GRID
 */
export async function searchTeams(query: string, game?: string) {
    if (!query || query.length < 2) return [];

    try {
        // Use the Central Client which has better team metadata
        const { searchTeams: centralSearch } = await import("@/app/lib/grid-central-client");
        const teams = await centralSearch(query);

        // Map to our simplified format
        // Filter by game if specified using externalLinks
        let filteredTeams = teams;

        if (game) {
            const gameLower = game.toLowerCase();
            const targetProvider = gameLower === 'lol' ? 'League of Legends' :
                gameLower === 'valorant' ? 'VALORANT' :
                    gameLower === 'cs2' ? 'CS2' : null;

            if (targetProvider) {
                filteredTeams = teams.filter((t: any) => {
                    // Check if any external link matches the target provider
                    // Some teams might not have links but are valid, but usually reliable limit 
                    // Set to loose filter or strict? User asked for strict "only shows ... if we pick ..."
                    // Let's try finding at least ONE link that matches.
                    // Note: 'League of Legends' might be 'LoL' in some providers, need to be careful.
                    // Based on user snippet: "VALORANT" is the name.
                    return t.externalLinks?.some((link: any) =>
                        link.dataProvider?.name === targetProvider
                    );
                });
            }
        }

        return filteredTeams.map((t: any) => ({
            id: t.id,
            name: t.name,
            acronym: t.acronym || t.nameShortened, // Handle inconsistent naming
            logoUrl: t.logoUrl,
        }));
    } catch (error) {
        console.error("Team search failed:", error);
        return [];
    }
}
