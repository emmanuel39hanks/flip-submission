"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { LightBulbIcon, ShieldExclamationIcon, TrophyIcon, ChatBubbleLeftRightIcon, CheckCircleIcon } from "@heroicons/react/24/outline";
import { DiscordService } from "@/app/lib/discord-service";

export default function TacticalRecommendations() {
    const [broadcasting, setBroadcasting] = useState<number | null>(null);

    const handleBroadcast = async (rec: any) => {
        const index = recommendations.indexOf(rec);
        setBroadcasting(index);

        try {
            await DiscordService.sendMessage({
                type: "callout",
                priority: rec.confidence.toLowerCase() === "high" ? "high" : "medium",
                title: rec.title,
                message: rec.instruction + "\n> Evidence: " + rec.evidence,
                timestamp: new Date().toLocaleTimeString(),
                confidence: rec.confidence === "High" ? 3 : 2
            });
            // Optional: Show success toast
        } catch (error) {
            console.error("Broadcast failed", error);
        } finally {
            // Keep loading briefly to show feedback or revert
            setTimeout(() => setBroadcasting(null), 1000);
        }
    };

    const recommendations = [
        {
            title: "Punish Early Aggression",
            instruction: "They aggressively push main lines in the first 15s. Hold passive angles and use mollys to delay their entry.",
            evidence: "80% First Contact < 15s",
            confidence: "High",
            icon: ShieldExclamationIcon,
            color: "text-red-500",
            bg: "bg-red-500/10",
            border: "border-red-500/20"
        },
        {
            title: "Exploit B-Site Rotation",
            instruction: "Their B-anchor over-rotates on noise A. Fake A execute and cut back to B for a 1v1 entry.",
            evidence: "B Anchor leaves > 60% on contact",
            confidence: "Med",
            icon: LightBulbIcon,
            color: "text-yellow-500",
            bg: "bg-yellow-500/10",
            border: "border-yellow-500/20"
        },
        {
            title: "Respect the Operator",
            instruction: "Jett plays aggressive Op lines on defense. Use flash/recon to clear long angles before peeking.",
            evidence: "Jett Op Kills top 5%",
            confidence: "High",
            icon: TrophyIcon,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            border: "border-blue-500/20"
        }
    ];

    return (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                How to Beat Them
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recommendations.map((rec, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + index * 0.1 }}
                        className={`relative p-6 rounded-xl border ${rec.bg} ${rec.border} group hover:scale-[1.02] transition-transform duration-300`}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-2 rounded-lg bg-black/20 ${rec.color}`}>
                                <rec.icon className="w-6 h-6" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider bg-black/20 ${rec.color}`}>
                                    {rec.confidence} Confidence
                                </span>
                                <button
                                    onClick={() => handleBroadcast(rec)}
                                    disabled={broadcasting === index}
                                    className={`p-1.5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors ${rec.color}`}
                                    title="Broadcast to Discord"
                                >
                                    {broadcasting === index ? (
                                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <ChatBubbleLeftRightIcon className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <h4 className={`text-lg font-bold ${rec.color} mb-3`}>{rec.title}</h4>
                        <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                            {rec.instruction}
                        </p>

                        <div className="pt-4 border-t border-black/10">
                            <div className="text-xs font-mono text-gray-400 flex items-center gap-2">
                                <span className="opacity-50">EVIDENCE:</span>
                                <span>{rec.evidence}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
