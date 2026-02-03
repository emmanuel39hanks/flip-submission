"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    ClockIcon,
    ArrowTopRightOnSquareIcon,
    ChartBarIcon,
    ArrowPathIcon
} from "@heroicons/react/24/outline";

interface Report {
    id: string;
    opponent: string;
    type: "scout" | "compare";
    game: string; // "valorant" | "lol" | "cs2"
    date: string;
    matches: number;
    confidence: "high" | "med" | "low";
}

const gameColors: Record<string, string> = {
    valorant: "#FF4655",
    lol: "#C89B3C",
    cs2: "#DE9B35",
};

export default function ReportCard({ report, index }: { report: Report; index: number }) {
    const isCompare = report.type === "compare";
    const gameColor = gameColors[report.game] || "#FFFFFF";

    return (
        <Link href={`/console/reports/${report.id}`}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group relative bg-white/5 hover:bg-white/[0.07] border border-white/5 rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-black/50 hover:scale-[1.02] cursor-pointer overflow-hidden"
            >
                {/* Top Bar: Game & Date */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: gameColor }}
                        />
                        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                            {report.game}
                        </span>
                    </div>
                    <span className="text-xs text-gray-500">
                        {report.date}
                    </span>
                </div>

                {/* Main Content */}
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-1">
                        {isCompare && (
                            <>
                                <span className="text-sm font-medium text-gray-400">Us</span>
                                <span className="text-sm text-gray-600">vs</span>
                            </>
                        )}
                        <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">
                            {report.opponent}
                        </h3>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium border ${isCompare
                            ? "bg-purple-400/10 text-purple-400 border-purple-400/20"
                            : "bg-blue-400/10 text-blue-400 border-blue-400/20"
                            }`}>
                            {isCompare ? "Comparison" : "Opponent Scout"}
                        </span>
                    </div>
                </div>

                {/* Bottom Stats */}
                <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                    <div>
                        <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                            <ClockIcon className="w-3 h-3" /> Window
                        </div>
                        <div className="text-sm font-medium text-gray-300">
                            Last {report.matches} Matches
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                            <ChartBarIcon className="w-3 h-3" /> Confidence
                        </div>
                        <div className={`text-sm font-bold ${report.confidence === "high" ? "text-green-500" :
                            report.confidence === "med" ? "text-yellow-500" :
                                "text-red-500"
                            }`}>
                            {report.confidence.toUpperCase()}
                        </div>
                    </div>
                </div>

                {/* Hover Actions */}
                <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                    <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">
                        <ArrowTopRightOnSquareIcon className="w-5 h-5" />
                    </button>
                </div>

                {/* Decorative Glow */}
                <div
                    className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full blur-[60px] opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"
                    style={{ backgroundColor: gameColor }}
                />
            </motion.div>
        </Link>
    );
}
