"use client";

import { motion } from "framer-motion";

export default function TeamIdentity({
    stats
}: {
    stats?: { winRate: number; kdRatio: number; }
}) {
    // Default values if no stats provided
    const winRate = stats?.winRate ?? 50;
    const kdRatio = stats?.kdRatio ?? 1.0;

    // Derived metrics for the UI
    // Consistency ~ Win Rate (scaled 0-100)
    const consistencyScore = Math.min(Math.round(winRate), 100);

    // Aggression ~ K/D Ratio (normalized: 0.8 -> 40, 1.2 -> 80)
    const aggressionScore = Math.min(Math.round((kdRatio - 0.5) * 100), 100);

    const identityStats = [
        { label: "Aggression (Est. from K/D)", value: aggressionScore, color: "bg-[#FF6B35]" },
        { label: "Consistency (Win Rate)", value: consistencyScore, color: "bg-white" },
        { label: "Utility Usage", value: 75, color: "bg-gray-500" },
        { label: "Trade Efficiency", value: 65, color: "bg-gray-600" },
    ];

    return (
        <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6 h-full shadow-lg">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 border-b border-[rgba(255,255,255,0.05)] pb-2">
                Identified Playstyle
            </h3>

            <div className="space-y-6">
                {identityStats.map((stat, index) => (
                    <div key={stat.label}>
                        <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider mb-2">
                            <span className="text-gray-300">{stat.label}</span>
                            <span className="text-white font-mono">{stat.value}/100</span>
                        </div>
                        <div className="h-1.5 bg-black/40 rounded-full overflow-hidden flex">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${stat.value}%` }}
                                transition={{ duration: 1, delay: 0.2 + index * 0.1 }}
                                className={`h-full rounded-full ${stat.color} shadow-[0_0_10px_rgba(255,107,53,0.2)]`}
                            />
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 pt-6 border-t border-[rgba(255,255,255,0.05)]">
                <h4 className="text-[#FF6B35] text-xs font-bold uppercase tracking-widest mb-3">
                    Automated Summary
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                    Based on {stats ? "official match data" : "available data"}, this team shows a
                    <strong className="text-white"> {consistencyScore > 55 ? "solid" : "volatile"} </strong>
                    consistency rating with
                    <strong className="text-white"> {aggressionScore > 60 ? "high" : "moderate"} </strong>
                    aggression output.
                </p>
            </div>
        </div>
    );
}
