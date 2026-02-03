"use client";

import { useState } from "react";
import { MagnifyingGlassIcon, FunnelIcon, DocumentTextIcon } from "@heroicons/react/24/outline";

interface Report {
    id: string;
    opponent: string;
    gridTeamId: string;
    gridTeamLogoUrl?: string | null;
    game: string;
    type: string;
    status: string;
    createdAt: string | Date;
    author: {
        name: string | null;
        email: string;
    };
}

export default function ReportsList({ reports }: { reports: Report[] }) {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredReports = reports.filter(report =>
        report.opponent.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden">
            {/* List Header */}
            <div className="p-6 border-b border-[rgba(255,255,255,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-lg font-bold text-white">Recent Reports</h2>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B35] transition-colors w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="p-2 bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-lg text-gray-400 hover:text-white hover:border-gray-500 transition-colors">
                        <FunnelIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* List Content */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/[0.02] border-b border-[rgba(255,255,255,0.05)]">
                            <th className="py-4 px-6 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Opponent</th>
                            <th className="py-4 px-6 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Game</th>
                            <th className="py-4 px-6 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Type</th>
                            <th className="py-4 px-6 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Status</th>
                            {/* Author column removed */}
                            <th className="py-4 px-6 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider text-right">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(255,255,255,0.02)]">
                        {filteredReports.map((report) => (
                            <tr
                                key={report.id}
                                onClick={() => window.location.href = `/console/reports/${report.id}`}
                                className="group hover:bg-white/[0.02] transition-colors cursor-pointer"
                            >
                                <td className="py-4 px-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 flex items-center justify-center text-[#FF6B35] font-bold text-sm group-hover:border-[#FF6B35]/30 transition-colors overflow-hidden relative">
                                            {report.gridTeamLogoUrl ? (
                                                <img src={report.gridTeamLogoUrl} alt={report.opponent} className="w-full h-full object-cover" />
                                            ) : (
                                                <span>{report.opponent.substring(0, 2).toUpperCase()}</span>
                                            )}
                                        </div>
                                        <div>
                                            <span className="font-bold text-white group-hover:text-[#FF6B35] transition-colors block">{report.opponent}</span>
                                            <span className="text-[10px] text-gray-600 font-mono">ID: {report.gridTeamId}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <span className="text-sm text-gray-300 font-medium">
                                        {report.game.toLowerCase() === 'lol' ? 'LoL' :
                                            report.game.toLowerCase() === 'valorant' ? 'VALORANT' :
                                                report.game.toUpperCase()}
                                    </span>
                                </td>
                                <td className="py-4 px-6">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${report.type === 'scout'
                                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                        : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                        }`}>
                                        {report.type === 'scout' ? 'Scouting' : 'Comparison'}
                                    </span>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-1.5 h-1.5 rounded-full ${report.status === 'Ready' || report.status === 'ready' ? 'bg-[#C2F84F] shadow-[0_0_8px_#C2F84F]' :
                                            report.status === 'Draft' || report.status === 'draft' ? 'bg-orange-400' : 'bg-gray-500'
                                            }`} />
                                        <span className="text-sm text-gray-300 capitalize">{report.status}</span>
                                    </div>
                                </td>
                                {/* Author cell removed */}
                                <td className="py-4 px-6 text-right">
                                    <span className="text-sm text-[#6B7280]">
                                        {new Date(report.createdAt).toLocaleDateString()}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredReports.length === 0 && (
                <div className="py-12 text-center">
                    <DocumentTextIcon className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">No reports found matching your search.</p>
                </div>
            )}
        </div>
    );
}
