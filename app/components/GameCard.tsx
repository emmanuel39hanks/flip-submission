"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface Game {
    id: string;
    name: string;
    shortName: string;
    color: string;
    imageUrl: string;
    description?: string;
    tagline?: string;
    features?: string[];
}

interface GameCardProps {
    game: Game;
    isActive: boolean;
    onClick: () => void;
    index: number;
}

export default function GameCard({ game, isActive, onClick, index }: GameCardProps) {
    return (
        <motion.button
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            onClick={onClick}
            className="w-full text-left transition-all duration-500 ease-out"
            style={{
                // Shuffle effect - active card moves right
                marginLeft: isActive ? "16px" : "0px",
            }}
            whileHover={{ x: isActive ? 0 : 12 }}
            whileTap={{ scale: 0.98 }}
        >
            <div
                className="rounded-2xl overflow-hidden transition-all duration-500"
                style={{
                    background: isActive
                        ? `linear-gradient(135deg, ${game.color}25, rgba(10,10,10,0.9))`
                        : "rgba(26, 22, 37, 0.4)",
                    boxShadow: isActive
                        ? `0 20px 60px ${game.color}30, 0 0 0 2px ${game.color}`
                        : "none",
                }}
            >
                {/* Main layout - Image takes full height */}
                <div className="flex items-stretch">
                    {/* Game image - FILLS THE SPACE */}
                    <div
                        className="relative flex-shrink-0 transition-all duration-500"
                        style={{
                            width: isActive ? "180px" : "140px",
                            height: isActive ? "110px" : "85px",
                        }}
                    >
                        <Image
                            src={game.imageUrl}
                            alt={game.name}
                            fill
                            className="object-cover transition-all duration-700"
                            style={{
                                transform: isActive ? "scale(1.05)" : "scale(1)",
                                filter: isActive ? "brightness(1.1) saturate(1.1)" : "brightness(0.7) saturate(0.85)",
                            }}
                            sizes="(max-width: 768px) 180px, 240px"
                            priority={index < 3}
                        />
                        {/* Subtle right edge fade */}
                        <div
                            className="absolute inset-y-0 right-0 w-16 transition-opacity duration-500"
                            style={{
                                background: isActive
                                    ? `linear-gradient(90deg, transparent, ${game.color}30)`
                                    : "linear-gradient(90deg, transparent, rgba(26,22,37,0.95))",
                            }}
                        />
                    </div>

                    {/* Game info */}
                    <div className="flex-1 flex flex-col justify-center px-5 py-4 min-w-0">
                        <div className="flex items-start gap-3">
                            {/* Active indicator bar */}
                            <motion.div
                                className="w-1 rounded-full flex-shrink-0 transition-all duration-500 mt-1"
                                style={{
                                    backgroundColor: isActive ? game.color : "rgba(255,255,255,0.15)",
                                    height: isActive ? "52px" : "28px",
                                }}
                                layout
                            />
                            <div className="flex-1 min-w-0">
                                <h3
                                    className={`font-bold tracking-wide transition-all duration-300 leading-tight ${isActive
                                        ? "text-xl"
                                        : "text-base text-[var(--text-muted)]"
                                        }`}
                                    style={{
                                        color: isActive ? game.color : undefined,
                                    }}
                                >
                                    {game.name}
                                </h3>
                                {isActive && game.tagline && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                        className="text-sm text-white/60 mt-2"
                                    >
                                        {game.tagline}
                                    </motion.p>
                                )}

                                {/* Explore button for active */}
                                {isActive && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.15 }}
                                        className="mt-3"
                                    >
                                        <span
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all hover:brightness-110"
                                            style={{
                                                backgroundColor: game.color,
                                                color: "white",
                                            }}
                                        >
                                            Explore
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <path d="M9 18l6-6-6-6" />
                                            </svg>
                                        </span>
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.button>
    );
}
