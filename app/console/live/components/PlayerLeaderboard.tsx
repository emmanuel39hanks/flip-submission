"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { getLiveGenericSeriesStats } from "../../../actions/get-live-stats";

export default function PlayerLeaderboard() {
    const [viewMode, setViewMode] = useState<'kda' | 'efficiency'>('kda');
    const [players, setPlayers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const SERIES_ID = "2825123";
            console.log(`[Leaderboard] Fetching real stats for Series ${SERIES_ID}...`);

            try {
                const stats = await getLiveGenericSeriesStats(SERIES_ID);
                console.log("[Leaderboard] Raw Grid Data:", stats);

                if (!stats || !stats.games || stats.games.length === 0) {
                    console.warn("[Leaderboard] No games found in series state.");
                    setLoading(false);
                    return;
                }

                // Get the latest game from the series
                const latestGame = stats.games[stats.games.length - 1];
                const allPlayers: any[] = [];

                latestGame.teams.forEach((team: any) => {
                    if (team.players) {
                        team.players.forEach((p: any) => {
                            allPlayers.push({ ...p, team: { name: team.name } });
                        });
                    }
                });

                // Transform GRID data to Leaderboard format
                const formatted = allPlayers.map((p: any) => {
                    const k = p.kills || 0;
                    const d = p.deaths || 0;
                    const a = p.killAssistsGiven || 0;
                    const adr = p.damageDealt || 0;
                    const money = p.money || 1;
                    const rounds = p.roundsPlayed || 18; // We might need to fetch rounds from somewhere else or approx

                    // Moneyball Calcs
                    const dgEfficiency = money > 0 ? (adr * rounds) / money : 0;
                    const survivalRating = d === 0 ? 100 : Math.max(0, 100 - (d * 3));

                    // Impact Logic
                    let impact = "Low";
                    if ((k - d) > 5 || survivalRating > 80) impact = "Med";
                    if ((k - d) > 10 || (dgEfficiency > 1.5 && d < 10)) impact = "High";

                    return {
                        name: p.name || "Unknown",
                        team: p.team?.name ? p.team.name.slice(0, 3).toUpperCase() : "??",
                        k, d, a,
                        adr: Math.round(adr),
                        rating: (0.5 + ((k + a / 3 - d) / rounds)).toFixed(2),
                        impact,
                        // Moneyball Specifics
                        dgEfficiency: dgEfficiency.toFixed(2),
                        survivalRating: survivalRating.toFixed(0),
                        valPerRound: Math.round(money / rounds),
                        tradePct: "50%"
                    };
                }).sort((a: any, b: any) => b.k - a.k);

                console.log("[Leaderboard] Formatted Players:", formatted);
                setPlayers(formatted);
            } catch (err) {
                console.error("[Leaderboard] Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    return (
        <div className="bg-[#1C1E26]/80 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden shadow-lg transition-all duration-300">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Live Player Impact</h3>
                <div className="flex gap-4 items-center">
                    {/* Toggle Switch */}
                    <div className="bg-black/40 p-1 rounded-lg flex items-center gap-1 border border-white/5">
                        <button
                            onClick={() => setViewMode('kda')}
                            className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === 'kda' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
                                }`}
                        >
                            Standard
                        </button>
                        <button
                            onClick={() => setViewMode('efficiency')}
                            className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === 'efficiency' ? 'bg-[#C2F84F] text-black shadow-[0_0_10px_rgba(194,248,79,0.3)]' : 'text-gray-500 hover:text-gray-300'
                                }`}
                        >
                            Moneyball
                        </button>
                    </div>

                    <div className="flex gap-2 items-center">
                        <span className={`w-1.5 h-1.5 rounded-full ${loading ? "bg-yellow-500" : "bg-[#C2F84F]"} animate-pulse`}></span>
                        <span className={`text-[10px] ${loading ? "text-yellow-500" : "text-[#C2F84F]"} font-bold uppercase tracking-wider hidden sm:block`}>
                            {loading ? "Fetching..." : "Live"}
                        </span>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-black/20 text-[10px] text-gray-500 uppercase tracking-wider">
                            <th className="p-4 font-bold">Player</th>
                            {viewMode === 'kda' ? (
                                <>
                                    <th className="p-4 font-bold text-center">R</th>
                                    <th className="p-4 font-bold text-center">ACS</th>
                                    <th className="p-4 font-bold text-center text-white">K</th>
                                    <th className="p-4 font-bold text-center">D</th>
                                    <th className="p-4 font-bold text-center">A</th>
                                    <th className="p-4 font-bold text-center">+/-</th>
                                </>
                            ) : (
                                <>
                                    <th className="p-4 font-bold text-center text-[#C2F84F]" title="Damage to Gold Ratio">D/G Eff.</th>
                                    <th className="p-4 font-bold text-center" title="Survival Rating (Low Deaths)">Surv.</th>
                                    <th className="p-4 font-bold text-center" title="Value Generated per Round">Val/R</th>
                                    <th className="p-4 font-bold text-center text-white" title="Trade Efficiency">Trade %</th>
                                </>
                            )}
                            <th className="p-4 font-bold text-right">Impact</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                        {loading && players.length === 0 ? (
                            <tr><td colSpan={8} className="p-8 text-center text-gray-500 italic">Accessing Grid API...</td></tr>
                        ) : players.map((player, i) => (
                            <motion.tr
                                key={player.name + i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="group hover:bg-white/5 transition-colors"
                            >
                                <td className="p-4 font-bold text-white flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded bg-gradient-to-br ${player.team === 'TS' ? 'from-[#C2F84F]/20 to-green-600/20 text-[#C2F84F]' : 'from-gray-500/20 to-gray-600/20 text-gray-400'} flex items-center justify-center font-black text-xs border border-white/5`}>
                                        {player.team}
                                    </div>
                                    {player.name}
                                </td>

                                {viewMode === 'kda' ? (
                                    <>
                                        <td className={`p-4 text-center font-bold ${Number(player.rating) >= 1.2 ? "text-[#C2F84F]" : Number(player.rating) < 0.9 ? "text-red-500" : "text-gray-400"}`}>
                                            {player.rating}
                                        </td>
                                        <td className="p-4 text-center text-gray-300 font-mono">{player.adr}</td>
                                        <td className="p-4 text-center text-white font-bold text-lg">{player.k}</td>
                                        <td className="p-4 text-center text-gray-500">{player.d}</td>
                                        <td className="p-4 text-center text-gray-500">{player.a}</td>
                                        <td className={`p-4 text-center font-mono font-bold ${player.k - player.d > 0 ? "text-[#C2F84F]" : "text-red-500"}`}>
                                            {player.k - player.d > 0 ? "+" : ""}{player.k - player.d}
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="p-4 text-center font-mono font-bold text-[#C2F84F]">
                                            {player.dgEfficiency}x
                                        </td>
                                        <td className={`p-4 text-center font-mono ${Number(player.survivalRating) > 80 ? "text-green-400" : "text-gray-500"}`}>
                                            {player.survivalRating}%
                                        </td>
                                        <td className="p-4 text-center font-mono text-gray-300">
                                            ${player.valPerRound}
                                        </td>
                                        <td className="p-4 text-center text-white font-bold">
                                            {player.tradePct}
                                        </td>
                                    </>
                                )}

                                <td className="p-4 text-right">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${player.impact === "High" ? "bg-[#C2F84F]/20 text-[#C2F84F] border border-[#C2F84F]/20" :
                                        player.impact === "Med" ? "bg-white/10 text-white border border-white/10" :
                                            "bg-gray-500/10 text-gray-500 border border-white/5"
                                        }`}>
                                        {player.impact}
                                    </span>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
