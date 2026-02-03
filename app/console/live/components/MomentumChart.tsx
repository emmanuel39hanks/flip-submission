"use client";

import { motion } from "framer-motion";

export default function MomentumChart() {
    return (
        <div className="bg-[#1C1E26]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6 shadow-lg">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Match Momentum</h3>

            {/* Momentum Graph Visualization */}
            <div className="relative h-48 w-full flex items-end justify-between gap-1 overflow-hidden">
                {/* Center Line */}
                <div className="absolute top-1/2 left-0 right-0 h-px bg-white/10 z-0" />

                {[...Array(40)].map((_, i) => {
                    // Bias towards positive to look good for demo
                    const isPositive = Math.random() > 0.4;
                    const height = Math.random() * 80 + 10; // min height for visibility
                    // Use tennis green for positive, dimmed red/orange for negative
                    const color = isPositive ? "bg-[#C2F84F]" : "bg-red-500/50";
                    const shadow = isPositive ? "shadow-[0_0_10px_rgba(194,248,79,0.2)]" : "";

                    return (
                        <motion.div
                            key={i}
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ duration: 0.5, delay: i * 0.02 }}
                            className={`w-full rounded-sm opacity-80 hover:opacity-100 transition-opacity relative z-10 ${color} ${shadow}`}
                            style={{
                                transformOrigin: isPositive ? "bottom" : "top",
                                marginBottom: isPositive ? "50%" : "auto",
                                marginTop: isPositive ? "auto" : "50%",
                            }}
                        />
                    );
                })}
            </div>

            {/* Head-to-Head Stats Bars */}
            <div className="grid grid-cols-2 gap-8 mt-8">
                {/* Stat 1 */}
                <div>
                    <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wider">
                        <span>Site Hit Success</span>
                        <span className="text-white">65%</span>
                    </div>
                    <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden flex">
                        <motion.div
                            initial={{ width: "0%" }}
                            animate={{ width: "65%" }}
                            className="bg-[#C2F84F] h-full shadow-[0_0_10px_#C2F84F]"
                        />
                    </div>
                </div>
                {/* Stat 2 */}
                <div>
                    <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wider">
                        <span>Round Win %</span>
                        <span className="text-white">58%</span>
                    </div>
                    <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden flex">
                        <motion.div
                            initial={{ width: "0%" }}
                            animate={{ width: "58%" }}
                            className="bg-[#C2F84F] h-full shadow-[0_0_10px_#C2F84F]"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
