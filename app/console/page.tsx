import Link from "next/link";
import {
    PlusIcon,
    ChartBarIcon,
    UserGroupIcon,
    DocumentTextIcon
} from "@heroicons/react/24/outline";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/auth";
import { redirect } from "next/navigation";
import ReportsList from "./components/ReportsList";

export default async function ConsolePage() {
    const session = await getSession();
    if (!session) {
        redirect("/sign-in");
    }

    const userId = session.user.id; // User must have an ID if logged in via better-auth

    // Find the user's team membership
    const member = await prisma.member.findFirst({
        where: { userId },
        include: { team: true }
    });

    if (!member) {
        redirect("/onboarding"); // No team? Onboard.
    }

    const teamId = member.teamId;

    // Fetch real reports
    const reports = await prisma.report.findMany({
        where: { teamId },
        orderBy: { createdAt: 'desc' },
        include: {
            author: {
                select: { name: true, email: true }
            }
        }
    });

    const reportCount = reports.length;

    return (
        <div className="min-h-screen relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D] via-[#0D0D0D] to-[#1A1A1A]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#FF6B35]/8 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 max-w-[1600px] mx-auto p-8 text-white font-sans">
                {/* Header Area */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight mb-2">{member.team.name} Overview</h1>
                        <div className="flex items-center gap-2 text-[#9CA3AF] text-sm font-medium">
                            <span>Console</span>
                            <span className="text-[#374151]">/</span>
                            <span className="text-white">Dashboard</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link href="/console/new">
                            <button className="flex items-center gap-2 bg-[#FF6B35] hover:bg-[#E55A25] text-white px-6 py-3 rounded-xl font-bold transition-all shadow-[0_4px_20px_rgba(255,107,53,0.3)] hover:shadow-[0_4px_25px_rgba(255,107,53,0.5)] active:scale-95">
                                New Report
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Stats Overview Rows */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] p-6 rounded-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                            <DocumentTextIcon className="w-24 h-24 text-[#FF6B35]" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-[#9CA3AF] font-medium text-sm uppercase tracking-wider mb-1">Total Reports</p>
                            <h3 className="text-4xl font-black text-white">{reportCount}</h3>
                            <p className="text-sm text-[#FF6B35] mt-2 font-medium flex items-center gap-1">
                                <span>Analysis Active</span>
                            </p>
                        </div>
                    </div>

                    <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] p-6 rounded-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                            <ChartBarIcon className="w-24 h-24 text-[#C2F84F]" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-[#9CA3AF] font-medium text-sm uppercase tracking-wider mb-1">Win Rate</p>
                            <h3 className="text-4xl font-black text-white">N/A</h3>
                            <p className="text-sm text-[#6B7280] mt-2 font-medium flex items-center gap-1">
                                <span>Requires Match Data</span>
                            </p>
                        </div>
                    </div>

                    <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] p-6 rounded-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                            <UserGroupIcon className="w-24 h-24 text-blue-500" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-[#9CA3AF] font-medium text-sm uppercase tracking-wider mb-1">Team Members</p>
                            <h3 className="text-4xl font-black text-white">1</h3>
                            <p className="text-sm text-blue-400 mt-2 font-medium flex items-center gap-1">
                                <span>Active</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Reports List Section */}
                <ReportsList reports={reports} />
            </div>
        </div>
    );
}
