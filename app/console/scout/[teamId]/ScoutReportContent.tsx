"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, SparklesIcon, RefreshCwIcon, AlertTriangle, CheckCircle, Target, Sword, Eye, Brain } from "lucide-react";
import { motion } from "framer-motion";
import { createScoutReport, generateScoutingData, refreshReport } from "@/app/actions/scouting";
import { ScoutingReport } from "@/app/lib/scout-service";
import { AIAnalysisResult } from "@/app/lib/ai-analyst";

interface ScoutReportContentProps {
    gridTeamId: string;
    gridTeamName: string;
    gridTeamLogo: string | null;
    userTeamId: string;
    userId: string;
    existingReport: {
        id: string;
        status: string;
        scoutingData: ScoutingReport | null;
        aiAnalysis: AIAnalysisResult | null;
        dataFetchedAt: string | null;
    } | null;
}

const FOCUS_OPTIONS = [
    { id: "draft", label: "Draft DNA", icon: Brain },
    { id: "early_game", label: "Early Game", icon: Sword },
    { id: "vision", label: "Vision", icon: Eye },
    { id: "macro", label: "Macro & Objectives", icon: Target },
];

export default function ScoutReportContent({
    gridTeamId,
    gridTeamName,
    gridTeamLogo,
    userTeamId,
    userId,
    existingReport,
}: ScoutReportContentProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [report, setReport] = useState(existingReport);
    const [error, setError] = useState<string | null>(null);
    const [selectedFocus, setSelectedFocus] = useState<string[]>([]);

    const toggleFocus = (id: string) => {
        setSelectedFocus(prev =>
            prev.includes(id)
                ? prev.filter(f => f !== id)
                : [...prev, id]
        );
    };

    const handleGenerate = async () => {
        setError(null);
        startTransition(async () => {
            try {
                // Create report if doesn't exist
                let reportId = report?.id;

                if (!reportId) {
                    const createResult = await createScoutReport({
                        gridTeamId,
                        teamId: userTeamId,
                        authorId: userId,
                        game: "lol",
                    });
                    reportId = createResult.reportId;
                }

                // Generate data with selected focus
                const result = await generateScoutingData(reportId, selectedFocus);

                if (result.success) {
                    setReport({
                        id: reportId,
                        status: "ready",
                        scoutingData: result.scoutingData as ScoutingReport,
                        aiAnalysis: result.aiAnalysis as AIAnalysisResult,
                        dataFetchedAt: new Date().toISOString(),
                    });
                    router.refresh();
                } else {
                    setError(result.error || "Failed to generate report");
                }
            } catch (err: any) {
                setError(err.message || "An error occurred");
            }
        });
    };

    const handleRefresh = async () => {
        if (!report?.id) return;
        setError(null);
        startTransition(async () => {
            try {
                const result = await refreshReport(report.id);

                if (result.success) {
                    setReport({
                        ...report,
                        status: "ready",
                        scoutingData: result.scoutingData as ScoutingReport,
                        aiAnalysis: result.aiAnalysis as AIAnalysisResult,
                        dataFetchedAt: new Date().toISOString(),
                    });
                    router.refresh();
                } else {
                    setError(result.error || "Failed to refresh report");
                }
            } catch (err: any) {
                setError(err.message || "An error occurred");
            }
        });
    };

    const hasData = report?.status === "ready" && report.scoutingData;
    const scoutingData = report?.scoutingData as ScoutingReport | null;
    const aiAnalysis = report?.aiAnalysis as AIAnalysisResult | null;

    return (
        <div className="max-w-7xl mx-auto px-6 pt-8 relative z-10">
            {/* Background Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#FF6B35]/10 rounded-full blur-[128px] pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <Link href="/console/scout" className="p-2 rounded-lg bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] hover:bg-white/5 text-gray-400 hover:text-white transition-all">
                        <ArrowLeftIcon className="w-5 h-5" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FF6B35]/20 text-[#FF6B35] uppercase tracking-wider border border-[#FF6B35]/20">
                                Scouting Report
                            </span>
                            <span className="text-xs text-gray-500 font-mono">ID: {gridTeamId}</span>
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tighter uppercase mt-1">
                            {gridTeamName}
                        </h1>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                    {hasData && (
                        <button
                            onClick={handleRefresh}
                            disabled={isPending}
                            className="flex items-center gap-2 px-5 py-2.5 bg-[#1A1A1A] border border-[rgba(255,255,255,0.1)] text-gray-300 rounded-xl font-bold hover:bg-white/5 transition-all disabled:opacity-50"
                        >
                            <RefreshCwIcon className={`w-4 h-4 ${isPending ? 'animate-spin' : ''}`} />
                            Refresh Data
                        </button>
                    )}
                    {!hasData && (
                        <button
                            onClick={handleGenerate}
                            disabled={isPending}
                            className="flex items-center gap-2 px-6 py-3 bg-[#FF6B35] text-white rounded-xl font-bold hover:bg-[#E55A25] transition-all shadow-[0_4px_20px_rgba(255,107,53,0.3)] disabled:opacity-50"
                        >
                            {isPending ? "Generating..." : "Generate Report"}
                        </button>
                    )}
                </div>
            </div>

            {/* Error Display */}
            {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                    <p>{error}</p>
                </div>
            )}

            {/* Processing State */}
            {isPending && (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-20 h-20 rounded-full border-4 border-t-[#FF6B35] border-gray-700 animate-spin mb-6 relative">
                        {gridTeamLogo && (
                            <img
                                src={gridTeamLogo}
                                alt={gridTeamName}
                                className="absolute inset-0 w-full h-full rounded-full object-cover opacity-50 p-2"
                            />
                        )}
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Generating Intelligence</h2>
                    <p className="text-gray-400 text-center max-w-md">
                        Fetching data from GRID API and running AI analysis...
                        {selectedFocus.length > 0 && (
                            <span className="block mt-2 text-[#FF6B35] text-sm">
                                Focusing on: {selectedFocus.map(f => FOCUS_OPTIONS.find(o => o.id === f)?.label).join(", ")}
                            </span>
                        )}
                    </p>
                </div>
            )}

            {/* No Data State */}
            {!hasData && !isPending && (
                <div className="flex flex-col items-center justify-center py-16 bg-[#1A1A1A] rounded-2xl border border-dashed border-[rgba(255,255,255,0.1)]">
                    {/* Team Logo / Placeholder */}
                    <div className="w-24 h-24 rounded-2xl bg-[#252525] flex items-center justify-center mb-6 overflow-hidden border-4 border-[#1A1A1A] shadow-xl">
                        {gridTeamLogo ? (
                            <img src={gridTeamLogo} alt={gridTeamName} className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-3xl font-black text-[#FF6B35]">
                                {gridTeamName.substring(0, 2).toUpperCase()}
                            </span>
                        )}
                    </div>

                    <h2 className="text-2xl font-bold text-white mb-2">Ready to Scout {gridTeamName}</h2>
                    <p className="text-gray-400 text-center max-w-md mb-8">
                        Configure your report focus areas or generate a standard balanced report.
                    </p>

                    {/* Focus Selector */}
                    <div className="mb-8 w-full max-w-2xl px-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {FOCUS_OPTIONS.map((option) => {
                                const Icon = option.icon;
                                const isSelected = selectedFocus.includes(option.id);
                                return (
                                    <button
                                        key={option.id}
                                        onClick={() => toggleFocus(option.id)}
                                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${isSelected
                                            ? "bg-[#FF6B35]/20 border-[#FF6B35] text-white"
                                            : "bg-[#252525] border-transparent text-gray-500 hover:bg-[#333]"
                                            }`}
                                    >
                                        <Icon className={`w-5 h-5 ${isSelected ? "text-[#FF6B35]" : "text-gray-500"}`} />
                                        <span className="text-xs font-bold">{option.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                        {selectedFocus.length === 0 && (
                            <p className="text-xs text-center text-gray-600 mt-3">
                                No specific focus selected (Standard Report)
                            </p>
                        )}
                    </div>

                    <button
                        onClick={handleGenerate}
                        className="flex items-center gap-2 px-8 py-4 bg-[#FF6B35] text-white rounded-xl font-bold text-lg hover:bg-[#E55A25] transition-all shadow-[0_4px_20px_rgba(255,107,53,0.3)]"
                    >
                        Generate Scouting Report
                    </button>
                </div>
            )}

            {/* Report Content */}
            {hasData && scoutingData && !isPending && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                >
                    {/* Last Updated */}
                    {report?.dataFetchedAt && (
                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span>Data fetched: {new Date(report.dataFetchedAt).toLocaleString()}</span>
                            {/* Show what was focused during generation if we persisted it, for now just show timestamp */}
                        </div>
                    )}

                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <MetricCard
                            label="Win Rate (3mo)"
                            value={`${scoutingData.winRate.toFixed(1)}%`}
                            subtext={`Form: ${scoutingData.recentForm}`}
                            color="orange"
                        />
                        <MetricCard
                            label="Combat Efficiency"
                            value={(scoutingData.avgKills / Math.max(1, scoutingData.avgDeaths)).toFixed(2)}
                            subtext={`${scoutingData.avgKills.toFixed(1)} K / ${scoutingData.avgDeaths.toFixed(1)} D`}
                            color="red"
                        />
                        <MetricCard
                            label="Macro Rating"
                            value={scoutingData.economyRating}
                            subtext="Based on net worth & objective control"
                            color="blue"
                        />
                        {scoutingData.visionScore && (
                            <MetricCard
                                label="Vision Score"
                                value={scoutingData.visionScore.toFixed(0)}
                                subtext={scoutingData.visionScore > 350 ? "🛡️ Excellent" : "Average"}
                                color="cyan"
                            />
                        )}
                    </div>

                    {/* Champion Pool */}
                    {scoutingData.championPool && scoutingData.championPool.length > 0 && (
                        <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4">Draft DNA (Top Picks)</h3>
                            <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
                                {scoutingData.championPool.slice(0, 10).map((champ, idx) => (
                                    <div key={champ.name} className="text-center p-3 bg-white/5 rounded-xl">
                                        <div className="text-xl font-bold text-[#FF6B35] mb-1">{idx + 1}</div>
                                        <p className="text-xs font-medium text-white truncate">{champ.name}</p>
                                        <p className="text-[10px] text-gray-500">{champ.pickRate.toFixed(0)}%</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* AI Analysis Section */}
                    {aiAnalysis && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Executive Summary */}
                            <div className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6">
                                <h3 className="text-lg font-bold text-white mb-4">Executive Summary</h3>
                                <p className="text-gray-300 leading-relaxed mb-6">{aiAnalysis.executiveSummary}</p>

                                <div className="space-y-6">
                                    {aiAnalysis.strengths.length > 0 && (
                                        <div>
                                            <h4 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-3">Strengths</h4>
                                            <div className="space-y-3">
                                                {aiAnalysis.strengths.map((s, i) => (
                                                    <div key={i} className="pl-4 border-l-2 border-green-500/30">
                                                        <div className="flex justify-between items-baseline mb-1">
                                                            <p className="font-bold text-white text-sm">{s.title}</p>
                                                            <span className="text-xs font-mono text-green-500">{s.stat}</span>
                                                        </div>
                                                        <p className="text-xs text-gray-400">{s.detail}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {aiAnalysis.weaknesses.length > 0 && (
                                        <div>
                                            <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-3">Weaknesses</h4>
                                            <div className="space-y-3">
                                                {aiAnalysis.weaknesses.map((w, i) => (
                                                    <div key={i} className="pl-4 border-l-2 border-red-500/30">
                                                        <div className="flex justify-between items-baseline mb-1">
                                                            <p className="font-bold text-white text-sm">{w.title}</p>
                                                            <span className="text-xs font-mono text-red-500">{w.stat}</span>
                                                        </div>
                                                        <p className="text-xs text-gray-400">{w.detail}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Tactical Recommendations */}
                            <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6">
                                <h3 className="text-lg font-bold text-white mb-4">Win Conditions</h3>

                                <div className="space-y-3 mb-6">
                                    {scoutingData.howToWin?.map((strategy, idx) => (
                                        <div key={idx} className="p-4 rounded-lg bg-white/5 border border-white/5">
                                            <div className="flex justify-between items-center mb-2">
                                                <h4 className="font-bold text-white text-sm">{strategy.title}</h4>
                                                <div className={`w-2 h-2 rounded-full ${strategy.confidence === "High" ? "bg-green-500" :
                                                        strategy.confidence === "Medium" ? "bg-yellow-500" : "bg-gray-500"
                                                    }`} />
                                            </div>
                                            <p className="text-xs text-gray-400 leading-relaxed">{strategy.strategy}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* AI Tactical Recommendations */}
                                {aiAnalysis?.tacticalRecommendations && aiAnalysis.tacticalRecommendations.length > 0 && (
                                    <div>
                                        <h4 className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-3">Coach's Setup</h4>
                                        <ul className="space-y-2">
                                            {aiAnalysis.tacticalRecommendations.map((rec, i) => (
                                                <li key={i} className="flex gap-3 text-sm text-gray-300 py-1">
                                                    <span className="text-[#FF6B35] font-mono">0{i + 1}</span>
                                                    <span>{rec}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Insights List */}
                    {scoutingData.insights && scoutingData.insights.length > 0 && (
                        <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4">Strategic Intelligence</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {scoutingData.insights.map((insight, idx) => (
                                    <div key={idx} className="flex gap-3 p-4 rounded-xl bg-white/5 border border-[rgba(255,255,255,0.05)]">
                                        <div className="w-8 h-8 rounded-full bg-[#FF6B35]/20 flex-shrink-0 flex items-center justify-center text-[#FF6B35] font-bold text-sm">
                                            {idx + 1}
                                        </div>
                                        <p className="text-gray-300 text-sm leading-relaxed">{insight}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Data Source Footer */}
                    <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-[#9CA3AF]">
                            <span className="font-bold text-[#FF6B35]">Data Confidence: High.</span> Verified match data from GRID Esports API.
                        </div>
                        <div className="text-xs text-[#6B7280] font-mono uppercase tracking-wider">
                            Team ID: {gridTeamId} • {aiAnalysis?.generatedAt ? `Generated: ${new Date(aiAnalysis.generatedAt).toLocaleDateString()}` : ''}
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

// Helper component for metric cards
function MetricCard({ label, value, subtext, color }: { label: string; value: string; subtext: string; color: string }) {
    const colorClasses = {
        orange: "text-[#FF6B35] border-[#FF6B35]/30",
        red: "text-red-500 border-red-500/30",
        blue: "text-blue-500 border-blue-500/30",
        cyan: "text-cyan-500 border-cyan-500/30",
        green: "text-green-500 border-green-500/30",
    };

    return (
        <div className={`p-6 rounded-2xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] hover:${colorClasses[color as keyof typeof colorClasses]} transition-all`}>
            <p className="text-gray-400 text-xs uppercase tracking-widest font-bold mb-1">{label}</p>
            <div className="text-4xl font-black text-white">{value}</div>
            <p className="text-xs text-gray-500 mt-2">{subtext}</p>
        </div>
    );
}
