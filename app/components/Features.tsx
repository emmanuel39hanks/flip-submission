"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import {
    MapIcon,
    UserGroupIcon,
    BoltIcon,
    LightBulbIcon,
} from "@heroicons/react/24/outline";

export default function Features() {
    return (
        <section id="features" className="py-24 px-6 lg:px-8 bg-[#0D0D0D]">
            <div className="max-w-6xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-16"
                >
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                        Everything you need to <span className="text-[#FF6B35]">outplay</span>
                    </h2>
                    <p className="text-[#6B7280] max-w-xl mx-auto">
                        Comprehensive scouting tools designed for competitive esports teams.
                    </p>
                </motion.div>

                {/* Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Large Card: Tactical Map */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="md:col-span-2 relative overflow-hidden h-[400px] rounded-3xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] group hover:border-[#FF6B35]/50 transition-colors"
                    >
                        <div className="absolute inset-0 z-0">
                            <Image
                                src="/images/tactical-map.png"
                                alt="Tactical Map Analysis"
                                fill
                                className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] via-[#1A1A1A]/50 to-transparent z-10"></div>
                        </div>

                        <div className="relative z-20 p-8 h-full flex flex-col justify-end">
                            <div className="w-12 h-12 rounded-xl bg-[#FF6B35]/20 flex items-center justify-center mb-4 backdrop-blur-md border border-[#FF6B35]/30">
                                <MapIcon className="w-6 h-6 text-[#FF6B35]" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">Tactical Map Analysis</h3>
                            <p className="text-[#9CA3AF] max-w-md">Visualize site execute patterns, entry paths, and utility usage with our high-tech map overlays.</p>
                        </div>
                    </motion.div>

                    {/* Small Card: Player Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="relative overflow-hidden h-[400px] rounded-3xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] group hover:border-[#FF6B35]/50 transition-colors"
                    >
                        <Image
                            src="/images/player-stats.png"
                            alt="Player Stats"
                            fill
                            className="object-cover opacity-40 group-hover:opacity-60 transition-opacity duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#1A1A1A] z-10"></div>

                        <div className="relative z-20 p-8 h-full flex flex-col">
                            <div className="w-12 h-12 rounded-xl bg-[#FF6B35]/20 flex items-center justify-center mb-6 border border-[#FF6B35]/30">
                                <UserGroupIcon className="w-6 h-6 text-[#FF6B35]" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Player Identity</h3>
                            <p className="text-[#9CA3AF] mb-8 flex-1">Deep dive into individual agent pools, performance flags, and playstyle indicators.</p>

                            {/* Stats Overlay */}
                            <div className="bg-[#0D0D0D]/80 backdrop-blur-md p-4 rounded-xl border border-[rgba(255,255,255,0.08)]">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs text-[#9CA3AF] font-bold uppercase">Impact Rating</span>
                                    <span className="text-[#FF6B35] font-bold">A+</span>
                                </div>
                                <div className="h-1.5 w-full bg-[#242424] rounded-full overflow-hidden">
                                    <div className="h-full bg-[#FF6B35] w-[85%] rounded-full shadow-[0_0_10px_#FF6B35]"></div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Small Card: Real-time */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                        className="relative overflow-hidden h-[300px] rounded-3xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] group hover:border-[#FF6B35]/50 transition-colors"
                    >
                        <div className="absolute inset-0 opacity-20">
                            {/* Animated grid line background effect */}
                            <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255, 107, 53, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 107, 53, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
                        </div>

                        <div className="relative z-20 p-8 h-full flex flex-col justify-center items-center text-center">
                            <div className="w-16 h-16 rounded-full bg-[#FF6B35]/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform border border-[#FF6B35]/20">
                                <BoltIcon className="w-8 h-8 text-[#FF6B35]" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Real-Time Sync</h3>
                            <p className="text-[#9CA3AF]">Live match data processed within <span className="text-white font-bold">5ms</span> of game events.</p>
                        </div>
                    </motion.div>

                    {/* Medium Card: AI Insights */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                        className="md:col-span-2 relative overflow-hidden h-[300px] rounded-3xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] group hover:border-[#FF6B35]/50 transition-colors"
                    >
                        <Image
                            src="/images/match-analytics.png"
                            alt="AI Insights"
                            fill
                            className="object-cover opacity-50 absolute right-0 w-1/2 mask-image-linear-to-l"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#1A1A1A] via-[#1A1A1A] to-transparent z-10"></div>

                        <div className="relative z-20 p-8 h-full flex flex-col justify-center max-w-lg">
                            <div className="flex items-start gap-6">
                                <div className="w-12 h-12 rounded-xl bg-[#FF6B35]/20 flex items-center justify-center flex-shrink-0 border border-[#FF6B35]/30">
                                    <LightBulbIcon className="w-6 h-6 text-[#FF6B35]" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">AI Coach Recommendations</h3>
                                    <p className="text-[#9CA3AF] mb-6">Get automated strategic advice based on your opponent's historical tendencies and live game state.</p>
                                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#242424] text-sm text-[#FF6B35]">
                                        <span className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse shadow-[0_0_8px_#FF6B35]"></span>
                                        Live Analysis Active
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
