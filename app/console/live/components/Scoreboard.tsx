"use client";

import { motion } from "framer-motion";

export default function Scoreboard() {
    return (
        <div className="relative z-40 bg-[#1C1E26]/80 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
            <div className="relative px-6 py-4 flex items-center justify-between">
                {/* Left: Team Scores */}
                <div className="flex items-center gap-8 md:gap-12">
                    {/* Our Team */}
                    <div className="flex items-center gap-4 md:gap-6">
                        <div className="relative">
                            <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-[#C2F84F] flex items-center justify-center font-black text-black text-xl shadow-[0_0_20px_rgba(194,248,79,0.3)]">
                                TS
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-3xl md:text-4xl font-black text-white leading-none tracking-tighter">13</div>
                            <div className="text-[10px] md:text-xs text-[#C2F84F] font-bold uppercase tracking-widest mt-1">Team Spirit</div>
                        </div>
                    </div>

                    {/* Match State */}
                    <div className="flex flex-col items-center px-6 md:px-8 border-x border-white/5 relative">
                        <div className="text-[10px] font-bold text-red-500 uppercase tracking-[0.2em] animate-pulse mb-1 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            Live
                        </div>
                        <div className="text-2xl md:text-3xl font-black text-white font-mono tracking-widest tabular-nums leading-none">
                            01:45
                        </div>
                        <div className="text-[10px] md:text-xs text-gray-500 font-medium mt-1 uppercase tracking-wider">Round 18</div>
                    </div>

                    {/* Opponent */}
                    <div className="flex items-center gap-4 md:gap-6">
                        <div className="text-left">
                            <div className="text-3xl md:text-4xl font-black text-white leading-none tracking-tighter opacity-70">9</div>
                            <div className="text-[10px] md:text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Sentinels</div>
                        </div>
                        <div className="relative">
                            <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-white/5 text-gray-400 flex items-center justify-center font-black text-xl border border-white/10">
                                SEN
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Economy Indicators */}
                <div className="hidden md:flex items-center gap-8">
                    <div className="text-right">
                        <div className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Economy</div>
                        <div className="flex items-center gap-1">
                            <div className="h-2 w-8 bg-[#C2F84F] rounded-full shadow-[0_0_10px_#C2F84F]" />
                            <div className="h-2 w-8 bg-[#C2F84F] rounded-full shadow-[0_0_10px_#C2F84F]" />
                            <div className="h-2 w-8 bg-[#C2F84F] rounded-full shadow-[0_0_10px_#C2F84F]" />
                            <div className="h-2 w-8 bg-white/10 rounded-full" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
