"use client";

import { motion } from "framer-motion";
import { LightBulbIcon, ExclamationTriangleIcon } from "@heroicons/react/24/solid";
import { TrendingUp, TrendingUpIcon, Eye, Flame, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { ScoutingService, ScoutingReport } from "../../../lib/scout-service";

interface Insight {
    id: number;
    type: "positive" | "warning" | "neutral";
    title: string;
    message: string;
    metric: string;
    icon: any;
    color: string;
    border: string;
}

interface CoachesEyeProps {
    teamId?: string;
    opponentId?: string;
}

export default function CoachesEye({ teamId, opponentId }: CoachesEyeProps) {
    const [insights, setInsights] = useState<Insight[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function generateInsights() {
            setLoading(true);
            const dynamicInsights: Insight[] = [];
            let insightId = 1;

            // Try to generate insights from opponent data
            if (opponentId) {
                try {
                    const report = await ScoutingService.generateReport(opponentId);
                    if (report) {
                        // Vision Score Insight
                        if (report.visionScore !== undefined) {
                            if (report.visionScore > 350) {
                                dynamicInsights.push({
                                    id: insightId++,
                                    type: "warning",
                                    title: "Vision Threat",
                                    message: `Opponent has excellent vision control (${report.visionScore.toFixed(0)} avg). Expect sweeper-heavy play.`,
                                    metric: `${report.visionScore.toFixed(0)} VS`,
                                    icon: Eye,
                                    color: "text-orange-400",
                                    border: "border-orange-400/30"
                                });
                            } else if (report.visionScore < 280) {
                                dynamicInsights.push({
                                    id: insightId++,
                                    type: "positive",
                                    title: "Vision Weakness",
                                    message: `Opponent has poor vision (${report.visionScore.toFixed(0)} avg). Flank and fog plays highly effective.`,
                                    metric: "Exploitable",
                                    icon: TrendingUpIcon,
                                    color: "text-[#C2F84F]",
                                    border: "border-[#C2F84F]/30"
                                });
                            }
                        }

                        // First Blood Insight
                        if (report.firstBloodRate !== undefined) {
                            if (report.firstBloodRate > 55) {
                                dynamicInsights.push({
                                    id: insightId++,
                                    type: "warning",
                                    title: "Early Game Danger",
                                    message: `Opponent gets first blood ${report.firstBloodRate.toFixed(0)}% of games. Play safe early.`,
                                    metric: "High FB%",
                                    icon: Flame,
                                    color: "text-red-400",
                                    border: "border-red-400/30"
                                });
                            } else if (report.firstBloodRate < 35) {
                                dynamicInsights.push({
                                    id: insightId++,
                                    type: "positive",
                                    title: "Early Game Opportunity",
                                    message: `Opponent weak early game (${report.firstBloodRate.toFixed(0)}% FB). Pressure lanes and invade.`,
                                    metric: "Snowball Them",
                                    icon: Target,
                                    color: "text-[#C2F84F]",
                                    border: "border-[#C2F84F]/30"
                                });
                            }
                        }

                        // Baron Efficiency Insight
                        if (report.baronEfficiency !== undefined) {
                            if (report.baronEfficiency > 4500) {
                                dynamicInsights.push({
                                    id: insightId++,
                                    type: "warning",
                                    title: "Baron Specialists",
                                    message: `Opponent converts Baron into ${(report.baronEfficiency / 1000).toFixed(1)}k gold avg. Contest or trade objectives.`,
                                    metric: "High Efficiency",
                                    icon: ExclamationTriangleIcon,
                                    color: "text-yellow-400",
                                    border: "border-yellow-400/30"
                                });
                            }
                        }

                        // Win Streak Momentum
                        if (report.winStreak && report.winStreak.current >= 3) {
                            dynamicInsights.push({
                                id: insightId++,
                                type: "warning",
                                title: "Momentum Alert",
                                message: `Opponent on ${report.winStreak.current}-game win streak. High confidence team.`,
                                metric: "🔥 Hot Form",
                                icon: Flame,
                                color: "text-orange-400",
                                border: "border-orange-400/30"
                            });
                        }
                    }
                } catch (e) {
                    console.warn("[CoachesEye] Failed to fetch opponent data:", e);
                }
            }

            // Fallback to default insights if none generated
            if (dynamicInsights.length === 0) {
                dynamicInsights.push(
                    {
                        id: 1,
                        type: "neutral",
                        title: "Loading Intel...",
                        message: "Scouting opponent team data. Insights will appear when opponent ID is provided.",
                        metric: "Pending",
                        icon: LightBulbIcon,
                        color: "text-blue-400",
                        border: "border-blue-400/30"
                    }
                );
            }

            setInsights(dynamicInsights);
            setLoading(false);
        }

        generateInsights();
    }, [teamId, opponentId]);

    return (
        <div className="bg-[#1C1E26]/50 backdrop-blur-xl border border-white/5 rounded-2xl p-6 shadow-2xl overflow-hidden relative">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C2F84F]/5 rounded-full blur-[80px] pointer-events-none" />

            <div className="flex items-center justify-between mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#C2F84F]/10 rounded-lg border border-[#C2F84F]/20">
                        <LightBulbIcon className="w-5 h-5 text-[#C2F84F]" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white leading-none">Coach's Eye</h3>
                        <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Moneyball Insights</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                    <div className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-yellow-400' : 'bg-[#C2F84F]'} animate-pulse`} />
                    <span className="text-[10px] font-bold text-gray-300">{loading ? 'ANALYZING' : 'LIVE ANALYSIS'}</span>
                </div>
            </div>

            <div className="space-y-3 relative z-10">
                {insights.map((insight, index) => (
                    <motion.div
                        key={insight.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`group p-4 rounded-xl border bg-black/20 hover:bg-black/30 transition-all ${insight.border}`}
                    >
                        <div className="flex items-start gap-4">
                            <insight.icon className={`w-5 h-5 mt-0.5 ${insight.color}`} />
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                    <span className={`text-xs font-bold uppercase tracking-wider ${insight.color}`}>
                                        {insight.title}
                                    </span>
                                    <span className="text-[10px] font-mono text-gray-500 bg-white/5 px-1.5 py-0.5 rounded">
                                        {insight.metric}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-300 leading-snug">
                                    {insight.message}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-center">
                <button className="text-xs text-gray-500 hover:text-[#C2F84F] transition-colors flex items-center gap-1 group">
                    <TrendingUp className="w-3 h-3 group-hover:scale-110 transition-transform" />
                    View Deep Correlation Report
                </button>
            </div>
        </div>
    );
}
