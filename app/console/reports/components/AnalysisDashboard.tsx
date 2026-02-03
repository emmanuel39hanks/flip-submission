"use client";

import { useState, useEffect, useRef } from "react";
import AnalysisLoader from "../../new/components/AnalysisLoader"; // Reusing the loader
import { SparklesIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import ReactMarkdown from 'react-markdown';

interface AnalysisDashboardProps {
    teamId: string;
    initialResult?: any; // Expecting the full { analysis, data } object
}

export default function AnalysisDashboard({ teamId, initialResult }: AnalysisDashboardProps) {
    const [isAnalyzing, setIsAnalyzing] = useState(!initialResult);
    const [analysisResult, setAnalysisResult] = useState<any>(initialResult || null);

    const [error, setError] = useState<string | null>(null);
    const hasFetched = useRef(false);

    useEffect(() => {
        // If we have no initial result, fetch it.
        // Also if we have a result but it seems incomplete (e.g. strict checks), we could refetch, but let's trust DB for now.
        if (!initialResult && !hasFetched.current) {
            hasFetched.current = true;
            handleGenerateAnalysis();
        }
    }, [teamId, initialResult]);

    const handleGenerateAnalysis = async () => {
        setIsAnalyzing(true);
        setError(null);

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ teamId }),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || "Failed to analyze team");
            }

            const data = await response.json();
            setAnalysisResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsAnalyzing(false);
        }
    };

    if (error) {
        return (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
                <ExclamationTriangleIcon className="w-10 h-10 text-red-500 mx-auto mb-2" />
                <h3 className="text-white font-bold">Analysis Failed</h3>
                <p className="text-red-300 text-sm mb-4">{error}</p>
                <button
                    onClick={handleGenerateAnalysis}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (isAnalyzing) {
        return (
            <div className="my-8">
                <AnalysisLoader />
            </div>
        );
    }

    if (!analysisResult && !isAnalyzing) {
        // Should not happen often due to auto-start, but fallback if something weird happens 
        return (
            <div className="py-8 text-center text-gray-500">
                <button onClick={handleGenerateAnalysis} className="text-[#FF6B35] hover:underline">Retry Analysis</button>
            </div>
        )
    }

    // --- Render Results ---
    const { analysis, data } = analysisResult;
    const enrichedStats = data?.stats?.game;

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* 1. New Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-xl p-6">
                    <p className="text-sm text-gray-400 mb-1">Team Forward %</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white">
                            {enrichedStats?.forwardPercentage?.avg?.toFixed(1) || "N/A"}%
                        </span>
                    </div>
                    <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
                        <div
                            className="h-full bg-[#FF6B35]"
                            style={{ width: `${enrichedStats?.forwardPercentage?.avg || 0}%` }}
                        />
                    </div>
                </div>

                <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-xl p-6">
                    <p className="text-sm text-gray-400 mb-1">Avg Vision Score</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white">
                            {enrichedStats?.visionScore?.avg?.toFixed(0) || "N/A"}
                        </span>
                    </div>
                    <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
                        <div
                            className="h-full bg-white"
                            style={{ width: `${Math.min((enrichedStats?.visionScore?.avg || 0) / 4, 100)}%` }}
                        />
                    </div>
                </div>

                <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-xl p-6">
                    <p className="text-sm text-gray-400 mb-1">Damage Differential</p>
                    <div className="flex items-center gap-4 mt-2">
                        <div className="flex-1">
                            <span className="text-xs text-gray-500">Dealt</span>
                            <div className="h-2 bg-white/10 rounded-full mt-1 overflow-hidden">
                                <div className="h-full bg-white w-3/4"></div>
                            </div>
                            <span className="text-sm text-white font-mono">
                                {(enrichedStats?.damageDealt?.avg / 1000).toFixed(1)}k
                            </span>
                        </div>
                        <div className="flex-1">
                            <span className="text-xs text-gray-500">Taken</span>
                            <div className="h-2 bg-white/10 rounded-full mt-1 overflow-hidden">
                                <div className="h-full bg-gray-600 w-1/2"></div>
                            </div>
                            <span className="text-sm text-white font-mono">
                                {(enrichedStats?.damageTaken?.avg / 1000).toFixed(1)}k
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 1.5 Draft DNA (Bans & Picks) */}
            {
                data?.draftProfile && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Bans */}
                        <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-xl p-6">
                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Top Bans</h4>
                            <div className="flex flex-wrap gap-2">
                                {Object.entries(data.draftProfile.bans || {})
                                    .sort(([, a]: any, [, b]: any) => b - a)
                                    .slice(0, 5)
                                    .map(([name, count]: any) => (
                                        <div key={name} className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded text-red-400 font-mono text-sm">
                                            <span className="font-bold">{name}</span>
                                            <span className="text-xs opacity-60">x{count}</span>
                                        </div>
                                    ))}
                                {Object.keys(data.draftProfile.bans || {}).length === 0 && <span className="text-gray-600 text-sm">No recent ban data found.</span>}
                            </div>
                        </div>

                        {/* Comfort Picks */}
                        <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-xl p-6">
                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Comfort Picks</h4>
                            <div className="flex flex-wrap gap-2">
                                {Object.entries(data.draftProfile.picks || {})
                                    .sort(([, a]: any, [, b]: any) => b - a)
                                    .slice(0, 5)
                                    .map(([name, count]: any) => (
                                        <div key={name} className="flex items-center gap-2 px-3 py-1.5 bg-[#FF6B35]/10 border border-[#FF6B35]/20 rounded text-[#FF6B35] font-mono text-sm">
                                            <span className="font-bold">{name}</span>
                                            <span className="text-xs opacity-60">x{count}</span>
                                        </div>
                                    ))}
                                {Object.keys(data.draftProfile.picks || {}).length === 0 && <span className="text-gray-600 text-sm">No recent pick data found.</span>}
                            </div>
                        </div>
                    </div>
                )
            }

            {/* 2. AI Analysis Text */}
            {/* 2. AI Analysis Text */}
            <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-xl p-6 shadow-2xl">
                <div className="mb-4 pb-4 border-b border-[rgba(255,255,255,0.05)]">
                    <h2 className="text-lg font-bold text-white">Tactical Analysis</h2>
                </div>

                <div className="prose prose-sm prose-invert prose-p:text-gray-300 prose-headings:text-white prose-strong:text-[#FF6B35] max-w-none max-h-[600px] overflow-y-auto pr-2 custom-scrollbar break-words">
                    <ReactMarkdown components={{
                        h1: ({ node, ...props }) => <h1 className="hidden" {...props} />, // Hide H1 as title is already above
                        h2: ({ node, ...props }) => <h3 className="text-sm font-black text-[#FF6B35] uppercase tracking-wider mt-6 mb-3 border-l-2 border-[#FF6B35] pl-3" {...props} />,
                        h3: ({ node, ...props }) => <h4 className="text-sm font-bold text-white mt-4 mb-2" {...props} />,
                        ul: ({ node, ...props }) => <ul className="list-none space-y-2 my-3 pl-1" {...props} />,
                        li: ({ node, ...props }) => (
                            <li className="flex items-start gap-2 text-xs leading-relaxed text-gray-300">
                                <span className="mt-1.5 w-1 h-1 rounded-full bg-gray-500 shrink-0" />
                                <span>{props.children}</span>
                            </li>
                        ),
                        p: ({ node, ...props }) => <p className="text-xs leading-relaxed mb-4 text-gray-400" {...props} />,
                        strong: ({ node, ...props }) => <span className="font-bold text-white" {...props} />,
                    }}>
                        {analysis}
                    </ReactMarkdown>
                </div>
            </div>

        </div >
    );
}
