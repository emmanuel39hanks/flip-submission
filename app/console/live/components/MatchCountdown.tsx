"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface MatchCountdownProps {
    startTime: string;
    teamA: string;
    teamB: string;
    gameTitle: string;
}

const getBackgroundImage = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes("lol") || t.includes("league")) return "/images/lol.jpg";
    if (t.includes("valorant")) return "/images/valorant.jpg";
    if (t.includes("cs") || t.includes("counter")) return "/images/cs2.jpg";
    if (t.includes("dota")) return "/images/dota2.jpg";
    return "/images/hero-collage.png";
};

export default function MatchCountdown({ startTime, teamA, teamB, gameTitle }: MatchCountdownProps) {
    const [timeLeft, setTimeLeft] = useState<{ days: number, hours: number, minutes: number, seconds: number } | null>(null);

    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = +new Date(startTime) - +new Date();
            if (difference > 0) {
                return {
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60)
                };
            }
            return { days: 0, hours: 0, minutes: 0, seconds: 0 };
        };

        // Initial calculation
        setTimeLeft(calculateTimeLeft());

        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [startTime]);

    const bgImage = getBackgroundImage(gameTitle || "");

    if (!timeLeft) return null;

    return (
        <div className="relative w-full h-full overflow-hidden flex flex-col items-center justify-center text-white">
            {/* Background */}
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url('${bgImage}')` }}
            >
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            </div>

            {/* Content */}
            <div className="relative z-10 font-bold text-center space-y-8 animate-in fade-in zoom-in duration-500">
                <div className="space-y-2">
                    <div className="text-xs uppercase tracking-[0.2em] text-[#C2F84F]">Starting In</div>
                    <div className="flex items-center gap-4 text-4xl md:text-6xl font-mono">
                        <div className="flex flex-col items-center">
                            <span>{String(timeLeft.days).padStart(2, '0')}</span>
                            <span className="text-[10px] text-gray-400 font-sans tracking-widest uppercase mt-2">Days</span>
                        </div>
                        <span className="text-gray-500 -mt-6">:</span>
                        <div className="flex flex-col items-center">
                            <span>{String(timeLeft.hours).padStart(2, '0')}</span>
                            <span className="text-[10px] text-gray-400 font-sans tracking-widest uppercase mt-2">Hours</span>
                        </div>
                        <span className="text-gray-500 -mt-6">:</span>
                        <div className="flex flex-col items-center">
                            <span>{String(timeLeft.minutes).padStart(2, '0')}</span>
                            <span className="text-[10px] text-gray-400 font-sans tracking-widest uppercase mt-2">Mins</span>
                        </div>
                        <span className="text-gray-500 -mt-6">:</span>
                        <div className="flex flex-col items-center">
                            <span className="text-[#C2F84F]">{String(timeLeft.seconds).padStart(2, '0')}</span>
                            <span className="text-[10px] text-gray-400 font-sans tracking-widest uppercase mt-2">Secs</span>
                        </div>
                    </div>
                </div>

                {/* Matchup */}
                <div className="flex items-center justify-center gap-6 md:gap-12">
                    <div className="text-right">
                        <h2 className="text-2xl md:text-4xl font-black uppercase leading-tight bg-clip-text text-transparent bg-gradient-to-l from-white to-gray-400">
                            {teamA}
                        </h2>
                    </div>

                    <div className="w-12 h-12 flex items-center justify-center bg-white/10 rounded-full font-mono text-sm text-gray-400 border border-white/10">
                        VS
                    </div>

                    <div className="text-left">
                        <h2 className="text-2xl md:text-4xl font-black uppercase leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                            {teamB}
                        </h2>
                    </div>
                </div>
            </div>
        </div>
    );
}
