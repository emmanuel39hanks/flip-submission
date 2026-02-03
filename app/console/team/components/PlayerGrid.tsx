"use client";

import { motion } from "framer-motion";
import { UserIcon, PlusIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline";

interface Player {
    id: string;
    name: string;
    role: string;
    image?: string;
    status: "active" | "sub" | "inactive";
}

export default function PlayerGrid({ players, onAdd }: { players: Player[], onAdd: () => void }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {/* Add Player Card */}
            <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onAdd}
                className="bg-white/5 border border-dashed border-white/20 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[300px] cursor-pointer hover:bg-white/10 hover:border-orange-500/50 group transition-all"
            >
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-orange-500/20 group-hover:text-orange-500 transition-colors">
                    <PlusIcon className="w-8 h-8 text-gray-400 group-hover:text-orange-500" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-orange-400">Add Player</h3>
                <p className="text-sm text-gray-500">Add to roster</p>
            </motion.div>

            {/* Player Cards */}
            {players.map((player, index) => (
                <motion.div
                    key={player.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative bg-[#1a1625] rounded-2xl overflow-hidden border border-white/5 group hover:border-white/20 transition-all"
                >
                    {/* Background Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />

                    {/* Player Image Placeholder (or Real Image) */}
                    <div className="h-48 bg-white/5 flex items-end justify-center">
                        <UserIcon className="w-32 h-32 text-gray-600 mb-4 opacity-50" />
                    </div>

                    {/* Content */}
                    <div className="absolute inset-x-0 bottom-0 p-6 z-10">
                        <div className="flex justify-between items-end mb-2">
                            <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">
                                {player.name}
                            </h3>
                            <button className="text-gray-400 hover:text-white">
                                <EllipsisHorizontalIcon className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="px-2 py-1 rounded bg-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-wider border border-orange-500/20">
                                {player.role}
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider border ${player.status === "active"
                                    ? "bg-green-500/20 text-green-400 border-green-500/20"
                                    : "bg-gray-500/20 text-gray-400 border-gray-500/20"
                                }`}>
                                {player.status}
                            </span>
                        </div>
                    </div>

                    {/* Hover Glow */}
                    <div className="absolute inset-0 border-2 border-orange-500/0 group-hover:border-orange-500/20 rounded-2xl transition-all pointer-events-none" />
                </motion.div>
            ))}
        </div>
    );
}
