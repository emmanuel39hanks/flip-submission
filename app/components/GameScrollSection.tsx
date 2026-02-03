"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import GameCard from "./GameCard";
import {
    PlayIcon,
    ArrowRightIcon,
    ChartBarSquareIcon,
    UserGroupIcon,
    MapIcon,
    LightBulbIcon,
} from "@heroicons/react/24/solid";

interface Game {
    id: string;
    name: string;
    shortName: string;
    description: string;
    tagline: string;
    color: string;
    features: string[];
    imageUrl: string;
}

const games: Game[] = [
    {
        id: "valorant",
        name: "VALORANT",
        shortName: "VALORANT",
        description: "Flip is your personal gaming assistant that will help you",
        tagline: "master your tactical gameplay",
        color: "#FF4655",
        features: [
            "Agent composition analysis",
            "Site hit tendencies",
            "Operator economy patterns",
            "First blood statistics",
        ],
        imageUrl: "/images/valorant.jpg",
    },
    {
        id: "lol",
        name: "LEAGUE OF LEGENDS",
        shortName: "LEAGUE",
        description: "Flip is your personal gaming assistant that will help you",
        tagline: "dominate the rift",
        color: "#C89B3C",
        features: [
            "Draft phase predictions",
            "Lane priority analysis",
            "Objective control timing",
            "Team fight positioning",
        ],
        imageUrl: "/images/lol.jpg",
    },
    {
        id: "cs2",
        name: "COUNTER STRIKE 2",
        shortName: "CS2",
        description: "Flip is your personal gaming assistant that will help you",
        tagline: "master your play",
        color: "#DE9B35",
        features: [
            "Utility usage patterns",
            "Economy management",
            "Map control analysis",
            "Trade kill efficiency",
        ],
        imageUrl: "/images/cs2.jpg",
    },
    {
        id: "pubg",
        name: "PUBG",
        shortName: "PUBG",
        description: "Flip is your personal gaming assistant that will help you",
        tagline: "dominate the battlegrounds",
        color: "#F2A900",
        features: [
            "Drop zone analysis",
            "Rotation patterns",
            "Loadout optimization",
            "Zone prediction",
        ],
        imageUrl: "/images/pubg.jpg",
    },
    {
        id: "dota2",
        name: "DOTA 2",
        shortName: "DOTA 2",
        description: "Flip is your personal gaming assistant that will help you",
        tagline: "conquer the battlefield",
        color: "#B8242A",
        features: [
            "Hero synergy analysis",
            "Laning matchup data",
            "Power spike timing",
            "Vision control patterns",
        ],
        imageUrl: "/images/dota2.jpg",
    },
];

export default function GameScrollSection() {
    const [activeGameIndex, setActiveGameIndex] = useState(0);
    const sectionRef = useRef<HTMLDivElement>(null);
    const gameListRef = useRef<HTMLDivElement>(null);

    const activeGame = games[activeGameIndex];

    useEffect(() => {
        const handleScroll = () => {
            if (!sectionRef.current || !gameListRef.current) return;

            const sectionTop = sectionRef.current.offsetTop;
            const sectionHeight = sectionRef.current.offsetHeight;
            const scrollPosition = window.scrollY - sectionTop;
            const scrollProgress = scrollPosition / (sectionHeight - window.innerHeight);

            // Calculate which game should be active based on scroll position
            const gameIndex = Math.min(
                Math.max(Math.floor(scrollProgress * games.length), 0),
                games.length - 1
            );

            if (gameIndex !== activeGameIndex) {
                setActiveGameIndex(gameIndex);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [activeGameIndex]);

    const featureIcons = [
        ChartBarSquareIcon,
        UserGroupIcon,
        MapIcon,
        LightBulbIcon,
    ];

    return (
        <section
            ref={sectionRef}
            id="games"
            className="relative bg-[#0D0D0D]"
            style={{ height: `${games.length * 100}vh` }}
        >
            <div className="sticky top-0 h-screen flex overflow-hidden">
                {/* Left Side - Game List */}
                <div
                    ref={gameListRef}
                    className="w-full md:w-[50%] lg:w-[45%] flex flex-col justify-center pl-8 pr-4 md:pl-12 md:pr-8 lg:pl-16 lg:pr-12 z-10 bg-[#0D0D0D]"
                >
                    <motion.p
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-xs text-[#6B7280] uppercase tracking-[0.2em] mb-8 font-medium"
                    >
                        Select Your Game
                    </motion.p>

                    <div className="space-y-4">
                        {games.map((game, index) => (
                            <GameCard
                                key={game.id}
                                game={game}
                                isActive={index === activeGameIndex}
                                onClick={() => setActiveGameIndex(index)}
                                index={index}
                            />
                        ))}
                    </div>
                </div>

                {/* Right Side - Enhanced Showcase Panel */}
                <div className="hidden md:flex w-[50%] lg:w-[55%] relative overflow-hidden bg-[#1A1A1A]">
                    {/* Full-bleed game image background */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeGame.id + "-bg"}
                            initial={{ opacity: 0, scale: 1.1 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.6 }}
                            className="absolute inset-0"
                        >
                            <Image
                                src={activeGame.imageUrl}
                                alt={activeGame.name}
                                fill
                                className="object-cover"
                                style={{ filter: "brightness(0.3) saturate(1.1)" }}
                                sizes="60vw"
                                priority
                            />
                            {/* Gradient overlays */}
                            <div
                                className="absolute inset-0"
                                style={{
                                    background: `linear-gradient(90deg, #0D0D0D 0%, transparent 50%)`,
                                }}
                            />
                        </motion.div>
                    </AnimatePresence>

                    {/* Content overlay */}
                    <div className="relative z-10 flex flex-col justify-center w-full p-12 lg:p-16">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeGame.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -30 }}
                                transition={{ duration: 0.5 }}
                                className="max-w-lg"
                            >
                                {/* Main headline */}
                                <h2 className="text-5xl lg:text-7xl font-black leading-none mb-4 tracking-tight text-white">
                                    {activeGame.shortName}
                                </h2>

                                <p className="text-xl lg:text-2xl text-white/80 font-medium mb-8">
                                    {activeGame.tagline}
                                </p>

                                {/* Features */}
                                <div className="grid grid-cols-2 gap-3 mb-10">
                                    {activeGame.features.map((feature, index) => {
                                        const Icon = featureIcons[index];
                                        return (
                                            <motion.div
                                                key={feature}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.3 + index * 0.05 }}
                                                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 backdrop-blur-sm"
                                            >
                                                <Icon
                                                    className="w-5 h-5 flex-shrink-0 text-[#FF6B35]"
                                                />
                                                <span className="text-sm text-white/80">{feature}</span>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* CTA */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="flex items-center gap-4"
                                >
                                    <button
                                        className="flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-base uppercase tracking-wide transition-all bg-[#FF6B35] hover:bg-[#FF8555] text-white"
                                    >
                                        <PlayIcon className="w-5 h-5" />
                                        Start Scouting
                                    </button>
                                </motion.div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Progress indicator */}
                    <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3">
                        {games.map((game, index) => (
                            <motion.button
                                key={index}
                                onClick={() => setActiveGameIndex(index)}
                                className="group relative"
                                whileHover={{ scale: 1.2 }}
                            >
                                <motion.div
                                    className="w-1.5 rounded-full transition-all duration-300"
                                    style={{
                                        backgroundColor:
                                            index === activeGameIndex
                                                ? "#FF6B35"
                                                : "rgba(255,255,255,0.2)",
                                        height: index === activeGameIndex ? "32px" : "12px",
                                    }}
                                />
                            </motion.button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
