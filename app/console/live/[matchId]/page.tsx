"use client";

import React, { useEffect, useState } from "react";
import {
    LightBulbIcon,
    ClipboardDocumentListIcon,
    EyeIcon,
    ChartBarIcon,
    XCircleIcon,
    PresentationChartLineIcon,
    CpuChipIcon
} from "@heroicons/react/24/outline";
import Scoreboard from "../components/Scoreboard";
import MomentumChart from "../components/MomentumChart";
import PlayerLeaderboard from "../components/PlayerLeaderboard";
import GridWidget from "../../../components/GridWidget";
import CoachCallouts from "../components/CoachCallouts";
import CoachesEye from "../components/CoachesEye";
import MapTendencies from "../../reports/components/MapTendencies";
import { getMatchDetails } from "../../../actions/get-live-matches";
import MatchCountdown from "../components/MatchCountdown";
import { InsightEngine, Insight } from "../../../lib/insight-engine";
import InsightCard from "../components/InsightCard";
import OracleWidget from "../../reports/components/OracleWidget";
import { MacroService, MacroAgendaItem } from "../../../lib/macro-service";

// Demo team IDs for GRID integration
const DEMO_TEAM_ID = "47558"; // Gen.G or similar
const DEMO_OPPONENT_ID = "47559"; // Opponent

export default function LiveMatchPage({ params }: { params: Promise<{ matchId: string }> }) {
    const { matchId } = React.use(params);

    const [matchData, setMatchData] = useState<any>(null);
    const [streamUrl, setStreamUrl] = useState<string>("https://player.twitch.tv/?channel=valorant&parent=localhost&muted=true");
    const [isUpcoming, setIsUpcoming] = useState(false);
    const [aiInsights, setAiInsights] = useState<Insight[]>([]);
    const [macroAgenda, setMacroAgenda] = useState<MacroAgendaItem[]>([]);
    const [activeTab, setActiveTab] = useState<"insights" | "macro" | "oracle">("insights");

    useEffect(() => {
        async function loadMatch() {
            if (matchId) {
                const data = await getMatchDetails(matchId);
                setMatchData(data);

                // Fetch real player insights from GRID
                if (data?.teams && data.teams.length >= 2) {
                    try {
                        // Get insights for players on opponent team
                        const opponentTeamId = data.teams[1]?.baseInfo?.id || DEMO_OPPONENT_ID;

                        // Use fetchPlayerInsights if we have a player ID
                        // For now, use analyzePlayer with match data
                        const allInsights: Insight[] = [];

                        // Try to get real insights from GRID
                        const playerInsights = await InsightEngine.generateDeepInsights(opponentTeamId);
                        allInsights.push(...playerInsights);

                        // Add fallback insights if none generated
                        if (allInsights.length === 0) {
                            allInsights.push({
                                type: "efficiency",
                                title: "Live Analysis Active",
                                description: "Real-time player data being processed from GRID feed.",
                                action: "Insights will appear as patterns emerge.",
                                score: 70,
                                severity: "low",
                                dataPoint: "LIVE"
                            });
                        }

                        setAiInsights(allInsights);
                    } catch (e) {
                        console.warn("[LiveMatch] Failed to load insights:", e);
                    }
                }

                // Fetch Macro Agenda
                try {
                    const agenda = await MacroService.getReviewAgenda(matchId, DEMO_TEAM_ID);
                    setMacroAgenda(agenda);
                } catch (e) {
                    console.warn("[LiveMatch] Failed to load macro agenda:", e);
                }

                // Check if upcoming
                if (data?.startTimeScheduled) {
                    const diff = new Date(data.startTimeScheduled).getTime() - Date.now();
                    if (diff > 1000 * 60 * 10) {
                        setIsUpcoming(true);
                    }
                }

                // Stream Logic
                if (data?.streams && data.streams.length > 0) {
                    setStreamUrl(data.streams[0].url);
                }
            }
        }
        loadMatch();
    }, [matchId]);

    const handleEndSession = () => {
        console.log("Session Ended - VOD Review will be available");
    };

    const teamA = matchData?.teams?.[0]?.baseInfo?.name || "TBD";
    const teamB = matchData?.teams?.[1]?.baseInfo?.name || "TBD";
    const teamAId = matchData?.teams?.[0]?.baseInfo?.id || DEMO_TEAM_ID;
    const teamBId = matchData?.teams?.[1]?.baseInfo?.id || DEMO_OPPONENT_ID;
    const gameTitle = matchData?.title?.nameShortened || "";

    return (
        <div className="min-h-screen bg-[#0D0D0D] text-white font-sans p-6 overflow-hidden flex flex-col selection:bg-[#FF6B35] selection:text-white">
            {/* Header / Scoreboard Area */}
            <div className="mb-6">
                <GridWidget
                    type="series-scoreboard"
                    id={matchId}
                    scopeType="series"
                    className="h-[120px] w-full"
                    theme={{
                        widgetContainer: {
                            backgroundColor: "rgba(26, 26, 26, 0.8)", // Darker, cleaner
                        }
                    }}
                />
            </div>

            {/* Main Content Grid (8/4 Layout) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 overflow-hidden h-full pb-20">

                {/* Left Column: Visuals & Primary Stats (8 cols) */}
                <div className="lg:col-span-8 flex flex-col gap-6 overflow-y-auto pr-2 scrollbar-hide">
                    {/* Stream / Map Visual Placeholder */}
                    <div className="aspect-video w-full bg-[#1A1A1A] rounded-2xl border border-white/5 relative overflow-hidden group shadow-2xl flex items-center justify-center">
                        {isUpcoming ? (
                            <MatchCountdown
                                startTime={matchData?.startTimeScheduled}
                                teamA={teamA}
                                teamB={teamB}
                                gameTitle={gameTitle}
                            />
                        ) : streamUrl ? (
                            <GridWidget
                                type="stream"
                                id={matchId}
                                scopeType="series"
                                className="h-full w-full"
                                streamUrl={streamUrl}
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center text-gray-500 gap-4">
                                <span className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                                    <div className="w-8 h-8 border-2 border-gray-600 border-t-[#FF6B35] rounded-full animate-spin" />
                                </span>
                                <div className="text-center">
                                    <p className="text-white font-bold uppercase tracking-widest text-sm">Waiting for Broadcast</p>
                                    <p className="text-xs mt-1">Status: {matchData?.status || "Connecting..."}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Tab Navigation for Assistant Coach Features */}
                    <div className="flex items-center gap-2 p-1 bg-[#1A1A1A] rounded-xl border border-white/5">
                        <button
                            onClick={() => setActiveTab("insights")}
                            className={`flex-[2] py-3 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === "insights"
                                ? "bg-[#FF6B35] text-white shadow-[0_0_20px_rgba(255,107,53,0.3)]"
                                : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <LightBulbIcon className="w-5 h-5" />
                            Player Insights
                        </button>
                        <button
                            onClick={() => setActiveTab("macro")}
                            className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === "macro"
                                ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                                : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <ClipboardDocumentListIcon className="w-5 h-5" />
                            Macro Review
                        </button>
                        <button
                            onClick={() => setActiveTab("oracle")}
                            className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === "oracle"
                                ? "bg-[#333] text-white border border-white/20 shadow-lg"
                                : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <CpuChipIcon className="w-5 h-5" />
                            The Oracle
                        </button>
                    </div>

                    {/* Tab Content */}
                    {activeTab === "insights" && aiInsights.length > 0 && (
                        <div className="space-y-4 animate-in fade-in">
                            <h3 className="section-title text-[#FF6B35] flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#FF6B35]" />
                                Assistant Coach Insights
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {aiInsights.map((insight, idx) => (
                                    <InsightCard key={idx} insight={insight} />
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === "macro" && (
                        <div className="space-y-4 animate-in fade-in">
                            <h3 className="section-title text-white flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                Macro Game Review Agenda
                            </h3>
                            <div className="grid grid-cols-1 gap-3">
                                {macroAgenda.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className={`p-4 rounded-xl border ${item.severity === "high"
                                            ? "bg-red-500/10 border-red-500/20"
                                            : item.severity === "medium"
                                                ? "bg-yellow-500/10 border-yellow-500/20"
                                                : "bg-blue-500/10 border-blue-500/20"
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${item.category === "Objectives" ? "bg-yellow-500/20 text-yellow-400" :
                                                item.category === "Economy" ? "bg-green-500/20 text-green-400" :
                                                    item.category === "Vision" ? "bg-blue-500/20 text-blue-400" :
                                                        "bg-red-500/20 text-red-400"
                                                }`}>
                                                {item.category.slice(0, 2).toUpperCase()}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-white text-sm">{item.title}</h4>
                                                <p className="text-xs text-gray-400 mt-1">{item.description}</p>
                                            </div>
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${item.severity === "high" ? "bg-red-500/20 text-red-500" :
                                                item.severity === "medium" ? "bg-yellow-500/20 text-yellow-500" :
                                                    "bg-gray-500/20 text-gray-400"
                                                }`}>
                                                {item.severity}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                {macroAgenda.length === 0 && (
                                    <p className="text-gray-500 text-center py-8">No macro issues detected yet.</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === "oracle" && (
                        <div className="animate-in fade-in">
                            <OracleWidget teamId={teamAId} />
                        </div>
                    )}

                    {/* Momentum Chart */}
                    <div className="p-1">
                        <h3 className="section-title text-white flex items-center gap-2 mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
                            Game Momentum
                        </h3>
                        <MomentumChart />
                    </div>

                    {/* NEW: Coach's Eye (Moneyball Insights) - Now with real opponent ID */}
                    <CoachesEye teamId={teamAId} opponentId={teamBId} />

                    {/* Player Leaderboard */}
                    <PlayerLeaderboard />
                </div>

                {/* Right Column: Sidebar Stats & Comms (4 cols) */}
                <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto scrollbar-hide">
                    {/* Tactical Comms Terminal */}
                    <CoachCallouts />

                    {/* Live Map Widget */}
                    <div className="w-full">
                        <MapTendencies matchId={matchId} />
                    </div>

                    {/* Session Actions */}
                    <div className="space-y-3">
                        <button
                            onClick={handleEndSession}
                            className="w-full py-4 bg-[#FF6B35]/10 hover:bg-[#FF6B35]/20 border border-[#FF6B35]/20 text-[#FF6B35] font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                        >
                            <PresentationChartLineIcon className="w-4 h-4" />
                            Generate Post-Game Report
                        </button>
                        <button
                            onClick={handleEndSession}
                            className="w-full py-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] uppercase tracking-widest text-xs flex items-center justify-center gap-2 group"
                        >
                            <div className="relative">
                                <XCircleIcon className="w-4 h-4" />
                                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full group-hover:animate-ping" />
                            </div>
                            End Live Session
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
