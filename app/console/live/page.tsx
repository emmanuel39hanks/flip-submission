"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, PlayCircleIcon } from "@heroicons/react/24/solid";
import { getLiveMatches } from "../../actions/get-live-matches";

export default function LiveMatchListPage() {
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchMatches() {
            try {
                const data = await getLiveMatches();
                setMatches(data);
            } catch (err) {
                console.error("Error loading matches:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchMatches();
    }, []);

    // Helper to determine status label
    const getStatus = (match: any) => {
        const start = new Date(match.startTimeScheduled).getTime();
        const now = Date.now();
        // If start time is within last 3 hours or in future but within 15 mins? 
        // For simulation purposes, let's treat the demo match 2825123 as LIVE always if returned.
        if (match.status === 'live' || match.id === "2825123") return "LIVE";
        if (start > now) return "Starting Soon";
        return "Finished";
    };

    return (
        <div className="min-h-screen text-white font-sans selection:bg-[#FF6B35] selection:text-white pb-20 bg-[#0D0D0D]">
            {/* Hero Section */}
            <div className="relative h-[400px] w-full overflow-hidden">
                {/* Background Image / Gradient */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage:
                            "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')",
                    }}
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-[#0D0D0D]/80 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D] via-transparent to-transparent" />
                </div>

                {/* Hero Content */}
                <div className="relative z-10 h-full max-w-7xl mx-auto px-6 flex flex-col justify-end pb-12">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="scrolling-text text-[#FF6B35] font-bold tracking-widest uppercase text-xs border border-[#FF6B35]/30 px-2 py-1 rounded bg-[#FF6B35]/10">
                            Live Coverage
                        </span>
                        <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-red-500 font-bold text-xs tracking-wider">
                            REAL-TIME DATA STREAM
                        </span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white mb-2 ml-[-4px]">
                        VCT AMERICAS
                        <span className="block text-2xl md:text-3xl font-medium text-gray-500 mt-2 tracking-normal">
                            KICKOFF TOURNAMENT
                        </span>
                    </h1>

                    <div className="mt-8 flex items-center gap-4">
                        <Link
                            href="/console/live/2825123"
                            className="bg-[#FF6B35] hover:bg-[#E55A25] text-white font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-all hover:scale-105 shadow-[0_0_20px_rgba(255,107,53,0.4)]"
                        >
                            <PlayCircleIcon className="w-5 h-5" />
                            Watch Stream
                        </Link>
                        <button className="bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold py-3 px-8 rounded-xl backdrop-blur-md transition-all">
                            View Schedule
                        </button>
                    </div>
                </div>
            </div>

            {/* Content Container */}
            <div className="max-w-7xl mx-auto px-6 mt-12">
                {/* Section Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <div className="w-1 h-6 bg-[#FF6B35] rounded-full" />
                        Active Sessions
                    </h2>
                    <div className="flex gap-2 text-sm text-gray-400">
                        <span className="text-white font-bold border-b-2 border-[#FF6B35] pb-1">All</span>
                        <span className="hover:text-white cursor-pointer transition-colors px-2">FPS</span>
                        <span className="hover:text-white cursor-pointer transition-colors px-2">MOBA</span>
                        <span className="hover:text-white cursor-pointer transition-colors px-2">Battle Royale</span>
                    </div>
                </div>

                {/* Match List Table (Glassmorphism) */}
                <div className="bg-[#1C1E26]/50 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-gray-500 bg-white/5">
                                <th className="p-4 font-medium pl-6">Event</th>
                                <th className="p-4 font-medium">Matchup</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Start Time</th>
                                <th className="p-4 font-medium"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr><td colSpan={5} className="p-12 text-center text-gray-500 animate-pulse">Scanning active frequencies...</td></tr>
                            ) : matches.map((match) => {
                                const status = getStatus(match);
                                const teamA = match.teams && match.teams[0]?.baseInfo?.name || "TBD";
                                const teamB = match.teams && match.teams[1]?.baseInfo?.name || "TBD";
                                const eventName = match.tournament?.name || match.title?.nameShortened || "Unknown Event";

                                return (
                                    <tr
                                        key={match.id}
                                        className="group hover:bg-white/5 transition-colors cursor-pointer"
                                    >
                                        <td className="p-4 pl-6">
                                            <div className="font-bold text-white max-w-[200px] truncate" title={eventName}>{eventName}</div>
                                            <div className="text-xs text-gray-500 font-mono mt-0.5">{match.title?.nameShortened}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-4">
                                                <span className={`font-bold ${status === "LIVE" ? "text-white" : "text-gray-300"}`}>
                                                    {teamA}
                                                </span>
                                                <span className="px-2 py-1 bg-black/40 rounded text-[10px] font-bold text-gray-500">
                                                    VS
                                                </span>
                                                <span className="font-bold text-gray-300">{teamB}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            {status === "LIVE" ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FF6B35]/10 text-[#FF6B35] border border-[#FF6B35]/20 animate-pulse">
                                                    <span className="relative flex h-2 w-2">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6B35] opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6B35]"></span>
                                                    </span>
                                                    LIVE
                                                </span>
                                            ) : (
                                                <span className="text-gray-500 text-xs font-bold uppercase tracking-wider px-2 py-1 rounded bg-white/5">
                                                    {status}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 text-right text-gray-400 font-mono text-xs">
                                            {new Date(match.startTimeScheduled).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="p-4 text-right pr-6">
                                            <Link
                                                href={`/console/live/${match.id}`}
                                                className="opacity-0 group-hover:opacity-100 transition-all inline-flex items-center gap-1 text-[#FF6B35] hover:text-[#ff8f66] text-xs font-bold uppercase tracking-wider"
                                            >
                                                View Intel <ArrowRightIcon className="w-3 h-3" />
                                            </Link>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Additional Section: Recent Highlights (Dynamic) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                    {matches.slice(0, 3).map((match, i) => (
                        <div
                            key={match.id}
                            className="bg-[#1C1E26]/50 backdrop-blur-xl border border-white/5 rounded-2xl p-6 hover:border-[#FF6B35]/50 transition-all group cursor-pointer hover:shadow-[0_0_30px_rgba(255,107,53,0.1)]"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="text-[10px] font-black text-[#FF6B35] uppercase tracking-widest border border-[#FF6B35]/30 px-2 py-1 rounded bg-[#FF6B35]/5">
                                    {match.status === 'live' ? 'LIVE NOW' : 'RECENT'}
                                </div>
                                <PlayCircleIcon className="w-8 h-8 text-white/20 group-hover:text-[#FF6B35] transition-colors" />
                            </div>
                            <h3 className="font-bold text-lg leading-tight mb-2 text-gray-200 group-hover:text-white transition-colors line-clamp-2">
                                {match.tournament?.name || "Tournament Match"}
                            </h3>
                            <p className="text-sm text-gray-500 mb-4">
                                {match.teams && match.teams[0]?.baseInfo?.name} vs {match.teams && match.teams[1]?.baseInfo?.name}
                            </p>

                            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-[#FF6B35] w-2/3 opacity-50 group-hover:opacity-100 transition-opacity" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
