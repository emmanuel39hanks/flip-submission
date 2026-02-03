"use client";

import { motion } from "framer-motion";
import { UserIcon } from "@heroicons/react/24/solid";

interface PlayerTendenciesProps {
    players?: any[];
}

export default function PlayerTendencies({ players = [] }: PlayerTendenciesProps) {
    if (!players || players.length === 0) {
        return (
            <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Player Tendencies</h3>
                <p className="text-gray-600 text-sm">No roster data available.</p>
            </div>
        );
    }

    return (
        <div className="bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6">Player Tendencies</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {players.map((player, index) => {
                    // Calculate basic stats or use fallback
                    const kda = player.stats?.game?.kills?.avg && player.stats?.game?.deaths?.avg
                        ? (player.stats.game.kills.avg / Math.max(1, player.stats.game.deaths.avg)).toFixed(2)
                        : "N/A";

                    return (
                        <motion.div
                            key={player.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-black/20 border border-[rgba(255,255,255,0.05)] rounded-xl p-4 hover:bg-white/5 transition-colors group"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full bg-[#252525] flex items-center justify-center border border-[rgba(255,255,255,0.05)] group-hover:border-[#FF6B35]/30 transition-colors">
                                    <UserIcon className="w-5 h-5 text-gray-500 group-hover:text-[#FF6B35] transition-colors" />
                                </div>
                                <div>
                                    <div className="font-bold text-white text-sm truncate max-w-[100px]" title={player.name}>{player.name}</div>
                                    <div className="text-xs text-gray-500">Player</div>
                                </div>
                            </div>

                            <div className="space-y-2 mt-4">
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">KD Ratio</span>
                                    <span className={`font-mono font-bold ${kda !== "N/A" && Number(kda) >= 1.2 ? "text-white" : "text-gray-400"}`}>{kda}</span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
