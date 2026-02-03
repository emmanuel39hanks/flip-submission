import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { getTeamById } from "@/app/lib/grid-central-client";
import ScoutReportContent from "./ScoutReportContent";

// Force dynamic rendering
export const dynamic = "force-dynamic";

interface PageProps {
    params: Promise<{ teamId: string }>;
}

async function getPageData(gridTeamId: string, userTeamId: string) {
    // Check for existing report
    const existingReport = await prisma.report.findFirst({
        where: {
            gridTeamId,
            teamId: userTeamId,
            type: "scout",
        },
    });

    // Get team info from GRID
    const gridTeam = await getTeamById(gridTeamId);

    return {
        report: existingReport,
        gridTeam,
    };
}

export default async function ScoutDetailPage({ params }: PageProps) {
    const session = await getSession();
    if (!session) {
        redirect("/sign-in");
    }

    const { teamId: gridTeamId } = await params;

    // Get user's team membership
    const member = await prisma.member.findFirst({
        where: { userId: session.user.id },
        include: { team: true },
    });

    if (!member) {
        redirect("/onboarding");
    }

    const { report, gridTeam } = await getPageData(gridTeamId, member.teamId);

    return (
        <div className="min-h-screen bg-[#0D0D0D] pb-20">
            <Suspense fallback={<LoadingSkeleton />}>
                <ScoutReportContent
                    gridTeamId={gridTeamId}
                    gridTeamName={gridTeam?.name || `Team ${gridTeamId}`}
                    gridTeamLogo={gridTeam?.logoUrl || null}
                    userTeamId={member.teamId}
                    userId={session.user.id}
                    existingReport={report ? {
                        id: report.id,
                        status: report.status,
                        scoutingData: report.scoutingData as any,
                        aiAnalysis: report.aiAnalysis as any,
                        dataFetchedAt: report.dataFetchedAt?.toISOString() || null,
                    } : null}
                />
            </Suspense>
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="max-w-7xl mx-auto px-6 pt-8">
            <div className="animate-pulse space-y-8">
                <div className="h-8 bg-white/5 rounded w-1/3" />
                <div className="h-64 bg-white/5 rounded-2xl" />
                <div className="grid grid-cols-4 gap-6">
                    <div className="h-32 bg-white/5 rounded-xl" />
                    <div className="h-32 bg-white/5 rounded-xl" />
                    <div className="h-32 bg-white/5 rounded-xl" />
                    <div className="h-32 bg-white/5 rounded-xl" />
                </div>
            </div>
        </div>
    );
}
