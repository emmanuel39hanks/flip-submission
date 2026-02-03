"use client";

import Link from "next/link";
import {
    ArrowDownTrayIcon,
    ExclamationTriangleIcon,
    DocumentTextIcon
} from "@heroicons/react/24/outline";
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import TeamIdentity from "./TeamIdentity";
import MapTendencies from "./MapTendencies";
import PlayerTendencies from "./PlayerTendencies";
import AnalysisDashboard from "./AnalysisDashboard";
import MacroAgendaCard from "./MacroAgendaCard";
import AnalysisLoader from "../../new/components/AnalysisLoader";

interface ReportClientViewProps {
    report: any;
    stats: any;
    roster: any[];
    agenda: any[];
}

export default function ReportClientView({ report, stats, roster, agenda }: ReportClientViewProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const reactToPrintFn = useReactToPrint({
        contentRef,
        documentTitle: `Scouting_Report_${report.opponent.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}`,
        pageStyle: `
            @page {
                size: auto;
                margin: 20mm;
            }
            @media print {
                body {
                    background-color: #0D0D0D !important;
                    -webkit-print-color-adjust: exact;
                }
                /* Hide things we don't want in print */
                .no-print {
                    display: none !important;
                }
            }
        `
    });

    const teamName = report.opponent || "Unknown Team";
    const hasStats = !!stats;

    return (
        <div className="max-w-[1600px] mx-auto pb-10 px-6 sm:px-8 font-sans">
            {/* Header - Actions Row */}
            {/* We keep the header OUTSIDE the print ref if we want to print just the report content, 
                OR we keep it inside but hide buttons. 
                Let's keep it inside but hide buttons via .no-print for a complete "Document" look. */}

            <div ref={contentRef} className="print:p-8 print:bg-[#0D0D0D] print:text-white">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pt-4">
                    <div>
                        <div className="flex items-center gap-2 text-[#9CA3AF] text-sm font-medium mb-1 no-print">
                            <span className="text-[#374151]">Reports</span>
                            <span className="text-[#374151]">/</span>
                            <span className="text-white">Analysis</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <h1 className="text-4xl font-black text-white tracking-tight">{teamName}</h1>
                            <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${report.gridTeamId ? "bg-[#FF6B35]/10 text-[#FF6B35] border-[#FF6B35]/20" : "bg-gray-800 text-gray-500 border-gray-700"}`}>
                                {report.gridTeamId ? "GRID Verified" : "Draft Report"}
                            </span>
                        </div>
                    </div>

                    {/* Actions - Hidden in Print */}
                    <div className="flex gap-3 no-print">
                        <button
                            onClick={() => reactToPrintFn()}
                            className="flex items-center gap-2 px-5 py-2.5 bg-[#1A1A1A] hover:bg-[#252525] text-sm font-bold text-white rounded-xl border border-[rgba(255,255,255,0.1)] transition-all"
                        >
                            <ArrowDownTrayIcon className="w-4 h-4" />
                            Export PDF
                        </button>
                    </div>
                </div>

                {/* AI Assistant Section */}
                <section className="mb-8 break-inside-avoid">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.1)] flex items-center justify-center text-white overflow-hidden relative">
                            {report.gridTeamLogoUrl ? (
                                <img src={report.gridTeamLogoUrl} alt={teamName} className="w-full h-full object-cover p-2" />
                            ) : (
                                <span className="text-xl font-black text-[#FF6B35]">{teamName.charAt(0).toUpperCase()}</span>
                            )}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">Assistant Coach Intelligence</h2>
                            <p className="text-sm text-[#9CA3AF]">AI-generated review points based on available series analysis.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Macro Agenda */}
                        <div className="col-span-12 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {agenda.length > 0 ? (
                                    agenda.map((item, idx) => (
                                        <div key={idx} className="break-inside-avoid">
                                            <MacroAgendaCard agenda={item} />
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full p-8 rounded-2xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] text-center flex flex-col items-center justify-center min-h-[200px]">
                                        <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                                            <DocumentTextIcon className="w-6 h-6 text-green-500" />
                                        </div>
                                        <p className="font-bold text-white text-lg mb-1">
                                            {hasStats ? "Neutral Game State Detected" : "Waiting for Match Data"}
                                        </p>
                                        <p className="text-sm text-gray-500 max-w-md">
                                            {hasStats ? "No significant macro anomalies or critical errors found in recent series. Team is playing standard meta." : "Once match data is processed, AI insights will appear here."}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Main Stats Grid */}
                {hasStats && (
                    <>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 break-inside-avoid">
                            <div className="lg:col-span-1 h-full">
                                <TeamIdentity
                                    stats={{
                                        winRate: stats?.teamStatistics?.game?.wins?.find((w: any) => w.value)?.percentage || 0,
                                        kdRatio: (stats?.teamStatistics?.series?.kills?.avg || 1) / (stats?.teamStatistics?.series?.deaths?.avg || 1)
                                    }}
                                />
                            </div>
                            <div className="lg:col-span-2 h-full">
                                <MapTendencies />
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="break-inside-avoid">
                                <PlayerTendencies players={roster} />
                            </div>
                            <div className="break-inside-avoid">
                                <AnalysisDashboard
                                    teamId={report.gridTeamId}
                                    initialResult={report.aiAnalysis}
                                />
                            </div>

                            {/* Footer Data Source */}
                            <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 break-inside-avoid">
                                <div className="text-sm text-[#9CA3AF]">
                                    <span className="font-bold text-[#FF6B35]">Confidence Level: High.</span> Verified match data integration active.
                                </div>
                                <div className="text-xs text-[#6B7280] font-mono uppercase tracking-wider">
                                    Source: GRID Esports API • {report.gridTeamId}
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {!hasStats && (
                    <div className="flex flex-col items-center justify-center p-12 bg-[#0F0F0F] rounded-2xl border border-[rgba(255,255,255,0.05)] text-center relative overflow-hidden group">
                        {/* Background Grid Pattern */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] opacity-20" />

                        <div className="relative z-10 flex flex-col items-center">
                            <div className="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.1)] flex items-center justify-center mb-6 shadow-2xl shadow-black/50 group-hover:border-[#FF6B35]/30 transition-colors duration-500">
                                <DocumentTextIcon className="w-8 h-8 text-gray-500 group-hover:text-[#FF6B35] transition-colors duration-500" />
                            </div>

                            <div className="flex items-center gap-2 mb-3">
                                <span className="w-2 h-2 rounded-full bg-gray-600 animate-pulse" />
                                <span className="text-xs font-mono uppercase tracking-widest text-gray-500">System_Link_Standby</span>
                            </div>

                            <h3 className="text-xl font-bold text-white mb-3">Waiting for Match Data</h3>
                            <p className="text-[#9CA3AF] max-w-sm text-sm leading-relaxed">
                                Initialize a GRID Esports connection or wait for the Series ID to propagate. Tactical analysis relies on active match telemetry.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
