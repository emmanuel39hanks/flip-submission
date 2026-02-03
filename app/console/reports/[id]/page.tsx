import Link from "next/link";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { gridService } from "@/app/lib/grid-service";
import { MacroService } from "../../../lib/macro-service";
import { prisma } from "@/app/lib/prisma";
import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth";
import ReportClientView from "../components/ReportClientView";

// Server Action to get data
async function getReportData(id: string) {
    const report = await prisma.report.findUnique({
        where: { id },
        include: { author: true }
    });

    if (!report) return { report: null, stats: null, roster: [], agenda: [] };

    let stats: any = null;
    let roster: any[] = [];
    let agenda: any[] = [];
    let persistedData: any = report.scoutingData;

    // 1. Check if we have persisted data
    if (persistedData && persistedData.stats) {
        console.log(`[Report] Using persisted scouting data for ${id}`);
        stats = persistedData.stats;
        roster = persistedData.roster;
        // Agenda might be computed live or also persisted?
        // Optimally we'd persist agenda too but for now let's just cache the expensive GRID calls
    }

    // 2. If no persisted data but valid GRID ID, fetch deep real stats
    if (!stats && report.gridTeamId) {
        try {
            console.log(`[Report] Fetching fresh data from GRID for ${id}`);
            // Use the Deep Data extraction (includes Roster, Stats, Drafts)
            const deepData = await gridService.getDeepTeamData(report.gridTeamId);
            stats = deepData.stats;
            roster = deepData.roster;

            // Save to DB to avoid future fetch penalty
            if (stats || roster.length > 0) {
                await prisma.report.update({
                    where: { id },
                    data: {
                        scoutingData: deepData as any, // Cast to JSON
                        dataFetchedAt: new Date()
                    }
                });
            }
        } catch (e) {
            console.error("Failed to fetch external stats", e);
        }
    }

    // 3. Always try to get macro agenda (lightweight enough usually, but could also be cached)
    if (report.gridTeamId) {
        try {
            agenda = await MacroService.getReviewAgenda(report.gridTeamId);
        } catch (e) {
            console.warn("Failed to get macro agenda", e);
        }
    }

    return { report, stats, roster, agenda };
}

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) redirect("/sign-in");

    const { id } = await params;
    const { report, stats, roster, agenda } = await getReportData(id);

    if (!report) {
        return (
            <div className="min-h-screen text-white flex flex-col items-center justify-center p-6 bg-[#0D0D0D]">
                <ExclamationTriangleIcon className="w-16 h-16 text-[#FF6B35] mb-6" />
                <h1 className="text-3xl font-black mb-2 tracking-tight">Report Not Found</h1>
                <p className="text-[#9CA3AF] mb-8 text-center max-w-md">
                    The requested report could not be found in your team's database.
                </p>
                <Link href="/console" className="px-8 py-3 bg-[#1A1A1A] border border-[rgba(255,255,255,0.1)] rounded-xl font-bold hover:bg-[#252525] transition-all">
                    Return to Console
                </Link>
            </div>
        );
    }

    return (
        <ReportClientView
            report={report}
            stats={stats}
            roster={roster}
            agenda={agenda}
        />
    );
}
