"use client";

import { motion } from "framer-motion";
import { Search, ArrowRight, Users, Sparkles, Target, Zap } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
interface TeamResult {
    id: string;
    name: string;
    nameShortened?: string;
    logoUrl?: string;
}

export default function ScoutPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<TeamResult[]>([]);
    const [recentTeams, setRecentTeams] = useState<TeamResult[]>([]);
    const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

    
    // Fetch initial data
    useEffect(() => {
        fetch("/api/grid/teams")
            .then(res => res.json())
            .then(data => {
                if (data.teams) {
                    setRecentTeams(data.teams.slice(0, 12));
                }
            })
            .catch(console.error);
    }, []);

    // Debounced search
    useEffect(() => {
        if (searchTimeout) clearTimeout(searchTimeout);

        if (searchTerm.length < 2) {
            setSearchResults([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);
        const timeout = setTimeout(async () => {
            try {
                const res = await fetch(`/api/grid/teams?q=${encodeURIComponent(searchTerm)}`);
                const data = await res.json();
                setSearchResults(data.teams || []);
            } catch (error) {
                console.error("Search failed:", error);
                setSearchResults([]);
            } finally {
                setIsSearching(false);
            }
        }, 300);

        setSearchTimeout(timeout);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    const displayResults = searchTerm.length >= 2 ? searchResults : [];

    return (
        <div className="min-h-screen relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D] via-[#0D0D0D] to-[#1A1A1A]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#FF6B35]/8 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 max-w-5xl mx-auto px-6 py-16">
                {/* Hero */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-5xl md:text-6xl font-black tracking-tight text-white mb-6">
                        Scout Your <span className="text-[#FF6B35]">Opponent</span>
                    </h1>

                    <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                        Comprehensive scouting reports powered by official GRID esports data.
                    </p>
                </motion.div>

                {/* Search */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="mb-16"
                >
                    <div className="relative">
                        <div className="bg-[#1A1A1A] border-2 border-[rgba(255,255,255,0.08)] rounded-2xl overflow-hidden shadow-xl">
                            <div className="flex items-center p-4 md:p-5">
                                <div className={`p-3 rounded-xl mr-4 transition-colors ${isFocused ? 'bg-[#FF6B35]/20' : 'bg-[#252525]'}`}>
                                    <Search className={`w-6 h-6 transition-colors ${isFocused ? 'text-[#FF6B35]' : 'text-gray-500'}`} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search team by name..."
                                    className="flex-1 bg-transparent border-none outline-none text-xl font-medium text-white placeholder-gray-500"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onFocus={() => setIsFocused(true)}
                                    onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                                />
                                {isSearching && (
                                    <div className="w-6 h-6 border-2 border-t-[#FF6B35] border-gray-700 rounded-full animate-spin" />
                                )}
                            </div>

                            {/* Search Results */}
                            {displayResults.length > 0 && isFocused && (
                                <div className="border-t border-[rgba(255,255,255,0.05)] max-h-80 overflow-y-auto">
                                    {displayResults.map((team) => (
                                        <div
                                            key={team.id}
                                            onMouseDown={(e) => {
                                                e.preventDefault(); // Prevent blur
                                                router.push(`/console/scout/${team.id}`);
                                            }}
                                            className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors border-b border-[rgba(255,255,255,0.03)] last:border-0 cursor-pointer"
                                        >
                                            <div className="w-12 h-12 flex items-center justify-center text-[#FF6B35] font-bold text-lg overflow-hidden">
                                                {team.logoUrl ? (
                                                    <img src={team.logoUrl} alt={team.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    team.name.substring(0, 2).toUpperCase()
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-white truncate text-lg">{team.name}</p>
                                                <p className="text-sm text-gray-500">{team.nameShortened || `GRID ID: ${team.id}`}</p>
                                            </div>
                                            <div className="flex items-center gap-2 text-[#FF6B35]">
                                                <span className="text-sm font-medium">Scout</span>
                                                <ArrowRight className="w-4 h-4" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* No Results */}
                            {searchTerm.length >= 2 && displayResults.length === 0 && !isSearching && isFocused && (
                                <div className="border-t border-[rgba(255,255,255,0.05)] p-8 text-center">
                                    <Target className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                                    <p className="text-gray-400 font-medium">No teams found for "{searchTerm}"</p>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Current Teams */}
                {recentTeams.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <div className="flex items-center mb-6">
                            <div>
                                <h2 className="font-bold text-white">Current Teams</h2>
                                <p className="text-xs text-gray-500">From GRID esports data</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {recentTeams.map((team) => (
                                <Link
                                    key={team.id}
                                    href={`/console/scout/${team.id}`}
                                    className="group p-4 rounded-xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] hover:border-[#FF6B35]/30 hover:bg-[#1A1A1A]/80 transition-all cursor-pointer block"
                                >
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-10 h-10 flex items-center justify-center text-gray-400 group-hover:text-[#FF6B35] font-bold text-sm transition-colors overflow-hidden">
                                            {team.logoUrl ? (
                                                <img src={team.logoUrl} alt={team.name} className="w-full h-full object-cover" />
                                            ) : (
                                                team.name.substring(0, 2).toUpperCase()
                                            )}
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-[#FF6B35] opacity-0 group-hover:opacity-100 transition-all ml-auto" />
                                    </div>
                                    <p className="font-bold text-white group-hover:text-[#FF6B35] truncate transition-colors">{team.name}</p>
                                    <p className="text-xs text-gray-600 truncate">{team.nameShortened || `ID: ${team.id}`}</p>
                                </Link>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
