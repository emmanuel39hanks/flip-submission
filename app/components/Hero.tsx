"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import Navbar from "./Navbar";

// Stats data
const stats = [
    { value: "2.4K+", label: "Teams" },
    { value: "50K+", label: "Reports" },
    { value: "5+", label: "Games" },
];

export default function Hero() {
    return (
        <section className="relative min-h-screen bg-[#0D0D0D]">
            <Navbar />

            {/* Main Content */}
            <div className="relative z-10 pt-32 pb-20 px-6 lg:px-8">
                <div className="max-w-5xl mx-auto">

                    {/* Main Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-center text-5xl md:text-6xl lg:text-7xl font-black leading-tight mb-6"
                    >
                        <span className="text-white">Turn </span>
                        <span className="text-[#FF6B35]">Data</span>
                        <br />
                        <span className="text-white">Into </span>
                        <span className="text-[#FF6B35]">Wins</span>
                    </motion.h1>

                    {/* Quote/Testimonial */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="max-w-2xl mx-auto text-center mb-12"
                    >
                        <p className="text-lg text-[#9CA3AF] leading-relaxed">
                            Scout opponents, analyze tendencies, and get AI-powered tactical recommendations across VALORANT, CS2, League of Legends, and more.
                        </p>
                    </motion.div>

                    {/* CTA Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24"
                    >
                        <Link
                            href="/signup"
                            className="px-8 py-4 bg-[#FF6B35] hover:bg-[#FF8555] text-white font-bold text-base rounded-xl transition-all"
                        >
                            Get Started Free
                        </Link>
                        <Link
                            href="#games"
                            className="px-8 py-4 bg-[#1A1A1A] hover:bg-[#242424] text-white font-medium text-base rounded-xl border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] transition-all"
                        >
                            See How It Works
                        </Link>
                    </motion.div>


                    {/* Available Now - Enhanced Visuals */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                        className="relative max-w-4xl mx-auto rounded-3xl bg-[#1A1A1A]/50 border border-[rgba(255,255,255,0.05)] p-10 overflow-hidden"
                    >
                        {/* Abstract background shine */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-[#FF6B35]/5 to-transparent blur-3xl pointer-events-none"></div>

                        <div className="relative z-10 flex flex-col items-center justify-center text-center gap-6">

                            {/* Trophy Visual - Larger */}
                            <div className="relative w-48 h-48 md:w-64 md:h-64 flex-shrink-0 mb-4 animate-float">
                                <Image
                                    src="/images/trophy.png"
                                    alt="Championship Trophy"
                                    fill
                                    className="object-contain drop-shadow-[0_0_30px_rgba(255,107,53,0.3)]"
                                />
                            </div>

                            {/* Text */}
                            <div>
                                <h2 className="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight">
                                    Available Now
                                </h2>
                                <p className="text-[#9CA3AF] text-lg">
                                    Start scouting your competition today
                                </p>
                            </div>

                        </div>
                    </motion.div>

                    {/* Stats Row */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.6 }}
                        className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-20 border-t border-[rgba(255,255,255,0.05)] pt-12"
                    >
                        {stats.map((stat) => (
                            <div key={stat.label} className="text-center group">
                                <div className="text-3xl md:text-4xl font-bold text-white mb-2 group-hover:text-[#FF6B35] transition-colors duration-300">
                                    {stat.value}
                                </div>
                                <div className="text-xs text-[#6B7280] uppercase tracking-wider font-semibold">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Subtle gradient at bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0D0D0D] to-transparent pointer-events-none" />
        </section>
    );
}
