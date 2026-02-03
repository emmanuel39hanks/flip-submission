"use client";

import { useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import PlayerGrid from "./components/PlayerGrid";

const initialPlayers = [
    { id: "1", name: "donk", role: "Rifler", status: "active" as const },
    { id: "2", name: "chopper", role: "IGL", status: "active" as const },
    { id: "3", name: "sh1ro", role: "AWPer", status: "active" as const },
    { id: "4", name: "magixx", role: "Lurker", status: "active" as const },
    { id: "5", name: "zont1x", role: "Rifler", status: "active" as const },
];

export default function TeamPage() {
    const [players, setPlayers] = useState(initialPlayers);
    const [isAdding, setIsAdding] = useState(false);

    const handleAddPlayer = () => {
        const newPlayer = {
            id: Math.random().toString(),
            name: "New Player",
            role: "Substitute",
            status: "sub" as const,
        };
        setPlayers([...players, newPlayer]);
    };

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Team Roster</h1>
                    <p className="text-gray-400">Manage your active lineup and substitutes.</p>
                </div>

                <button
                    onClick={handleAddPlayer}
                    className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white px-5 py-2.5 rounded-lg font-bold transition-all"
                >
                    <PlusIcon className="w-5 h-5" />
                    Quick Add
                </button>
            </div>

            {/* Roster Grid */}
            <PlayerGrid players={players} onAdd={handleAddPlayer} />
        </div>
    );
}
