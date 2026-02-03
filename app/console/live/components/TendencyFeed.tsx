"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ExclamationTriangleIcon, FireIcon, MapIcon } from "@heroicons/react/24/outline";

const tendencies = [
    {
        id: 1,
        type: "danger",
        title: "B Site Heavy",
        description: "They've hit B Site 3 of the last 4 rounds.",
        evidence: "75% B-Exec Rate (Last 5)",
        icon: MapIcon,
        color: "text-red-500",
        bgColor: "bg-red-500/10",
        borderColor: "border-red-500/20",
    },
    {
        id: 2,
        type: "pattern",
        title: "Weak Economy",
        description: "Their economy is broken. Expect a force buy or light shields.",
        evidence: "Avg $1.8k bank",
        icon: ExclamationTriangleIcon,
        color: "text-yellow-500",
        bgColor: "bg-yellow-500/10",
        borderColor: "border-yellow-500/20",
    },
    {
        id: 3,
        type: "streak",
        title: "Entry Hot Streak",
        description: "Their Jett is finding the opening duel consistently.",
        evidence: "3 First Bloods in a row",
        icon: FireIcon,
        color: "text-orange-500",
        bgColor: "bg-orange-500/10",
        borderColor: "border-orange-500/20",
    },
];

export default function TendencyFeed() {
    return (
        <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 px-1">Live Tendencies</h3>

            <AnimatePresence>
                {tendencies.map((item, index) => (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`relative p-4 rounded-xl border ${item.bgColor} ${item.borderColor} overflow-hidden`}
                    >
                        {/* Pulse effect for new items */}
                        {index === 0 && (
                            <div className="absolute top-2 right-2 flex h-3 w-3">
                                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${item.color.replace('text-', 'bg-')}`}></span>
                                <span className={`relative inline-flex rounded-full h-3 w-3 ${item.color.replace('text-', 'bg-')}`}></span>
                            </div>
                        )}

                        <div className="flex gap-4">
                            <div className={`shrink-0 p-2 rounded-lg bg-black/20 ${item.color}`}>
                                <item.icon className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className={`font-bold text-sm ${item.color} mb-1`}>{item.title}</h4>
                                <p className="text-sm text-gray-300 mb-2 leading-relaxed">
                                    {item.description}
                                </p>
                                <div className="inline-flex items-center px-2 py-1 rounded bg-black/20 border border-white/5 text-xs font-mono text-gray-400">
                                    {item.evidence}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
