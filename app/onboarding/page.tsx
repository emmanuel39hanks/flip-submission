"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/app/lib/auth-client";

export default function OnboardingPage() {
    const router = useRouter();
    const { data: session } = useSession();
    const [step, setStep] = useState<"CHOICE" | "CREATE" | "JOIN">("CHOICE");
    const [teamName, setTeamName] = useState("");
    const [inviteCode, setInviteCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleCreateTeam = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/team/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: teamName }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            router.push("/console");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleJoinTeam = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/team/join", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: inviteCode }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            router.push("/console");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center text-white font-sans p-4 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-[#FF6B35]/5 to-transparent blur-3xl pointer-events-none"></div>

            <div className="relative z-10 max-w-md w-full bg-[#1A1A1A] p-8 rounded-2xl border border-[rgba(255,255,255,0.08)] shadow-2xl">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-black mb-2 tracking-tight">Welcome to Flip</h1>
                    <p className="text-[#9CA3AF]">Get started by setting up your team context.</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded text-sm">
                        {error}
                    </div>
                )}

                {step === "CHOICE" && (
                    <div className="space-y-4">
                        <button
                            onClick={() => setStep("CREATE")}
                            className="w-full p-6 border border-[rgba(255,255,255,0.08)] rounded-xl hover:border-[#FF6B35] hover:bg-[#FF6B35]/5 transition-all text-left group bg-[#0D0D0D]"
                        >
                            <div className="font-bold text-lg mb-1 group-hover:text-[#FF6B35] transition-colors">Create a New Team</div>
                            <p className="text-[#9CA3AF] text-sm group-hover:text-gray-300">I am a founder, coach, or manager starting a fresh squad.</p>
                        </button>

                        <div className="relative flex items-center py-2">
                            <div className="flex-grow border-t border-[rgba(255,255,255,0.08)]"></div>
                            <span className="flex-shrink-0 mx-4 text-[#6B7280] text-sm">Or</span>
                            <div className="flex-grow border-t border-[rgba(255,255,255,0.08)]"></div>
                        </div>

                        <button
                            onClick={() => setStep("JOIN")}
                            className="w-full p-6 border border-[rgba(255,255,255,0.08)] rounded-xl hover:border-[#FF6B35] hover:bg-[#FF6B35]/5 transition-all text-left group bg-[#0D0D0D]"
                        >
                            <div className="font-bold text-lg mb-1 group-hover:text-[#FF6B35] transition-colors">Join with Invite Code</div>
                            <p className="text-[#9CA3AF] text-sm group-hover:text-gray-300">I have a code from my team manager.</p>
                        </button>
                    </div>
                )}

                {step === "CREATE" && (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Team Name</label>
                            <input
                                type="text"
                                value={teamName}
                                onChange={(e) => setTeamName(e.target.value)}
                                placeholder="e.g. Cloud9, T1, G2 Esports"
                                className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B35] transition-colors"
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setStep("CHOICE")}
                                className="flex-1 px-4 py-3 bg-[#1A1A1A] text-white rounded-xl border border-[rgba(255,255,255,0.08)] hover:bg-[#242424] transition-all"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleCreateTeam}
                                disabled={loading || !teamName}
                                className="flex-1 px-4 py-3 bg-[#FF6B35] text-white font-bold rounded-xl hover:bg-[#E55A25] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(255,107,53,0.39)]"
                            >
                                {loading ? "Creating..." : "Create Team"}
                            </button>
                        </div>
                    </div>
                )}

                {step === "JOIN" && (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Invite Token</label>
                            <input
                                type="text"
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value)}
                                placeholder="Paste your invite code here"
                                className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B35] transition-colors"
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setStep("CHOICE")}
                                className="flex-1 px-4 py-3 bg-[#1A1A1A] text-white rounded-xl border border-[rgba(255,255,255,0.08)] hover:bg-[#242424] transition-all"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleJoinTeam}
                                disabled={loading || !inviteCode}
                                className="flex-1 px-4 py-3 bg-[#FF6B35] text-white font-bold rounded-xl hover:bg-[#E55A25] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(255,107,53,0.39)]"
                            >
                                {loading ? "Joining..." : "Join Team"}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
