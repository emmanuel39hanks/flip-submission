"use client";

import { useState, useTransition, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
    ArrowLeftIcon,
    UserGroupIcon,
    ArrowsRightLeftIcon,
    MagnifyingGlassIcon,
    CheckCircleIcon,
    ChevronRightIcon,
    ComputerDesktopIcon,
} from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";
import { searchTeams, createScoutReport } from "@/app/actions/scouting";

import AnalysisLoader from "./components/AnalysisLoader";

export default function NewReportPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [reportType, setReportType] = useState<"scout" | "compare">("scout");
    const [selectedGame, setSelectedGame] = useState("lol");
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [selectedTeam, setSelectedTeam] = useState<any>(null);
    const [recentTeams, setRecentTeams] = useState<any[]>([]);
    const [isSearching, startSearch] = useTransition();
    const [isCreating, setIsCreating] = useState(false); // Managed manually for loader control

    const games = [
        { id: "lol", name: "League of Legends", image: "/images/lol.jpg" },
        { id: "valorant", name: "VALORANT", image: "/images/valorant.jpg" },
        { id: "cs2", name: "CS2", image: "/images/cs2.jpg" },
        { id: "dota2", name: "DOTA 2", image: "/images/dota2.jpg" },
        { id: "pubg", name: "PUBG", image: "/images/pubg.jpg" },
    ];

    useEffect(() => {
        // Fetch recent teams filtered by the selected game
        fetch(`/api/grid/teams?game=${selectedGame}`)
            .then(res => res.json())
            .then(data => {
                if (data.teams) {
                    setRecentTeams(data.teams.slice(0, 8));
                }
            })
            .catch(console.error);
    }, [selectedGame]);

    const handleSearch = (query: string) => {
        setSearchQuery(query);
        if (query.length > 2) {
            startSearch(async () => {
                const results = await searchTeams(query, selectedGame);
                setSearchResults(results);
            });
        } else {
            setSearchResults([]);
        }
    };

    const handleCreateReport = async () => {
        if (!selectedTeam) return;

        setIsCreating(true);

        try {
            // 1. Create DB Record
            const result = await createScoutReport({
                gridTeamId: selectedTeam.id,
                game: selectedGame,
                gridTeamLogoUrl: selectedTeam.logoUrl
            });

            if (result.reportId) {
                // 2. Trigger AI Analysis (Pre-generation)
                // We do this client side so we can show the specific loader steps
                // and because it might take longer than Vercel output limits if synchronous
                await fetch("/api/analyze", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        teamId: selectedTeam.id,
                        reportId: result.reportId
                    }),
                });

                // 3. Redirect after analysis is done
                router.push(`/console/reports/${result.reportId}`);
            }
        } catch (e) {
            console.error("Creation failed", e);
            setIsCreating(false);
        }
    };

    if (isCreating) {
        return (
            <div className="fixed inset-0 z-50 bg-[#0D0D0D] flex items-center justify-center">
                <AnalysisLoader />
            </div>
        );
    }

    return (
        <div className="min-h-screen relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D] via-[#0D0D0D] to-[#1A1A1A]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#FF6B35]/8 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 max-w-[1600px] mx-auto pb-20 px-6 sm:px-8">
                {/* Header */}
                <header className="flex items-center gap-4 py-8 mb-8 border-b border-white/5">
                    <Link href="/console" className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
                        <ArrowLeftIcon className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black text-white tracking-tight">New Analysis</h1>
                        <p className="text-sm text-gray-500">Create a new tactical report or match preparation</p>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Left Sidebar: Progress */}
                    <div className="lg:col-span-3 space-y-6">
                        <div className="sticky top-10">
                            <div className={`p-4 rounded-xl border mb-4 transition-all ${step === 1 ? "bg-white/5 border-orange-500/50" : "border-white/5 opacity-50"}`}>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${step === 1 ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-400"}`}>1</span>
                                    <h3 className="font-bold text-white">Report Context</h3>
                                </div>
                                <p className="text-xs text-gray-400 pl-9">Select report type and game title.</p>
                            </div>

                            <div className={`p-4 rounded-xl border mb-4 transition-all ${step === 2 ? "bg-white/5 border-orange-500/50" : "border-white/5 opacity-50"}`}>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${step === 2 ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-400"}`}>2</span>
                                    <h3 className="font-bold text-white">Target Selection</h3>
                                </div>
                                <p className="text-xs text-gray-400 pl-9">Search for the opponent team based on the selected game.</p>
                            </div>

                            <div className="mt-8 p-4 rounded-xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)]">
                                <h4 className="flex items-center gap-2 text-sm font-bold text-white mb-2">
                                    Pro Tip
                                </h4>
                                <p className="text-xs text-gray-400 leading-relaxed">
                                    Ensure you select the correct game title. Querying a LoL team in Valorant mode will fail.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Content */}
                    <div className="lg:col-span-9">
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    {/* Game Selection */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Select Game Title</label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                                            {games.map(g => (
                                                <button
                                                    key={g.id}
                                                    onClick={() => setSelectedGame(g.id)}
                                                    className={`relative group h-48 rounded-2xl border overflow-hidden transition-all text-left ${selectedGame === g.id
                                                        ? "border-[#FF6B35] ring-1 ring-[#FF6B35]"
                                                        : "border-white/10 hover:border-white/30"
                                                        }`}
                                                >
                                                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10" />
                                                    <img
                                                        src={g.image}
                                                        alt={g.name}
                                                        className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${selectedGame === g.id ? "scale-110" : "group-hover:scale-110"}`}
                                                    />
                                                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent z-20">
                                                        <span className="font-black text-white text-lg uppercase tracking-wide">{g.name}</span>
                                                    </div>
                                                    {selectedGame === g.id && (
                                                        <div className="absolute top-3 right-3 z-30 w-6 h-6 rounded-full bg-[#FF6B35] flex items-center justify-center shadow-lg">
                                                            <CheckCircleIcon className="w-4 h-4 text-white" />
                                                        </div>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Type Selection */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Analysis Objective</label>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div
                                                onClick={() => setReportType("scout")}
                                                className={`cursor-pointer p-6 rounded-2xl border transition-all ${reportType === "scout"
                                                    ? "bg-[#FF6B35]/10 border-[#FF6B35]/50 shadow-[0_0_30px_rgba(255,107,53,0.1)]"
                                                    : "bg-[#1A1A1A] border-white/5 hover:border-white/20"
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between mb-4 mt-2">
                                                    <div className={`p-3 rounded-xl ${reportType === "scout" ? "bg-[#FF6B35] text-white" : "bg-[#252525] text-gray-400"}`}>
                                                        <UserGroupIcon className="w-6 h-6" />
                                                    </div>
                                                    {reportType === "scout" && <CheckCircleIcon className="w-6 h-6 text-[#FF6B35]" />}
                                                </div>
                                                <h3 className="text-lg font-bold text-white mb-2">Team Scouting</h3>
                                                <p className="text-sm text-gray-400 mb-4">General analysis of a team's strengths, weaknesses, and playstyle identity.</p>
                                            </div>

                                            <div
                                                onClick={() => setReportType("compare")}
                                                className={`cursor-pointer p-6 rounded-2xl border transition-all ${reportType === "compare"
                                                    ? "bg-[#FF6B35]/10 border-[#FF6B35]/50 shadow-[0_0_30px_rgba(255,107,53,0.1)]"
                                                    : "bg-[#1A1A1A] border-white/5 hover:border-white/20"
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between mb-4 mt-2">
                                                    <div className={`p-3 rounded-xl ${reportType === "compare" ? "bg-[#FF6B35] text-white" : "bg-[#252525] text-gray-400"}`}>
                                                        <ArrowsRightLeftIcon className="w-6 h-6" />
                                                    </div>
                                                    {reportType === "compare" && <CheckCircleIcon className="w-6 h-6 text-[#FF6B35]" />}
                                                </div>
                                                <h3 className="text-lg font-bold text-white mb-2">Match Preparation</h3>
                                                <p className="text-sm text-gray-400 mb-4">Specific matchup analysis comparing your stats vs theirs for an upcoming game.</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-6">
                                        <button
                                            onClick={() => setStep(2)}
                                            className="flex items-center gap-2 px-8 py-4 bg-[#FF6B35] hover:bg-[#E55A25] text-white font-bold rounded-xl transition-all shadow-[0_4px_20px_rgba(255,107,53,0.3)] hover:shadow-[0_4px_25px_rgba(255,107,53,0.5)] active:scale-95"
                                        >
                                            Next Step <ChevronRightIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    <div>
                                        <label className="block text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                                            Search {games.find(g => g.id === selectedGame)?.name} Team
                                        </label>
                                        <div className="relative">
                                            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                            <input
                                                type="text"
                                                placeholder={`Search for a team...`}
                                                className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-white/50 transition-all text-lg"
                                                value={searchQuery}
                                                onChange={(e) => handleSearch(e.target.value)}
                                                autoFocus
                                            />
                                            {isSearching && (
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                                </div>
                                            )}
                                        </div>

                                        {!searchQuery && recentTeams.length > 0 && (
                                            <div className="mt-8">
                                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Popular Teams</h3>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    {recentTeams.map((team) => (
                                                        <button
                                                            key={team.id}
                                                            onClick={() => setSelectedTeam(team)}
                                                            className={`flex flex-col items-center gap-3 p-4 rounded-xl border transition-all ${selectedTeam?.id === team.id
                                                                ? "bg-white/10 border-white"
                                                                : "bg-[#1A1A1A] border-white/5 hover:border-[#FF6B35]/30 hover:bg-[#1A1A1A]/80"
                                                                }`}
                                                        >
                                                            <div className="w-12 h-12 flex items-center justify-center text-gray-400 font-bold text-sm bg-black/20 rounded-full overflow-hidden">
                                                                {team.logoUrl ? (
                                                                    <img src={team.logoUrl} alt={team.name} className="w-full h-full object-cover" />
                                                                ) : (
                                                                    team.name.substring(0, 2).toUpperCase()
                                                                )}
                                                            </div>
                                                            <div className="text-center">
                                                                <h4 className="font-bold text-white text-sm truncate max-w-[120px]">{team.name}</h4>
                                                                <p className="text-[10px] text-gray-500">ID: {team.id}</p>
                                                            </div>
                                                            {selectedTeam?.id === team.id && (
                                                                <CheckCircleIcon className="w-5 h-5 text-green-500 mt-1" />
                                                            )}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Search Results */}
                                        {searchQuery && (
                                            <div className="mt-4 grid grid-cols-1 gap-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                                                {searchResults.map((team) => (
                                                    <motion.button
                                                        layout
                                                        key={team.id}
                                                        onClick={() => setSelectedTeam(team)}
                                                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${selectedTeam?.id === team.id
                                                            ? "bg-white/10 border-white"
                                                            : "bg-white/5 border-transparent hover:bg-white/10"
                                                            }`}
                                                    >
                                                        {team.logoUrl ? (
                                                            <img src={team.logoUrl} alt={team.name} className="w-10 h-10 object-contain" />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-xs font-bold text-gray-500">
                                                                {team.acronym || "??"}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <h4 className="font-bold text-white">{team.name}</h4>
                                                            <p className="text-xs text-gray-500">ID: {team.id}</p>
                                                        </div>
                                                        {selectedTeam?.id === team.id && (
                                                            <CheckCircleIcon className="ml-auto w-6 h-6 text-green-500" />
                                                        )}
                                                    </motion.button>
                                                ))}
                                                {searchQuery.length > 2 && searchResults.length === 0 && !isSearching && (
                                                    <div className="text-center py-8 text-gray-500">No teams found matching "{searchQuery}"</div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-center pt-6 border-t border-white/5">
                                        <button
                                            onClick={() => setStep(1)}
                                            className="text-gray-400 hover:text-white font-medium px-4 py-2 transition-colors"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handleCreateReport}
                                            disabled={!selectedTeam || isCreating}
                                            className={`flex items-center gap-2 px-8 py-4 bg-[#FF6B35] hover:bg-[#E55A25] text-white font-bold rounded-xl shadow-[0_4px_20px_rgba(255,107,53,0.3)] hover:shadow-[0_4px_25px_rgba(255,107,53,0.5)] active:scale-95 transition-all ${(!selectedTeam || isCreating) ? "opacity-50 cursor-not-allowed" : ""}`}
                                        >
                                            {isCreating ? (
                                                <>Creating Report...</>
                                            ) : (
                                                <>Generate Report</>
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
