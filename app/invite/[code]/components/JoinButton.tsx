"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function JoinButton({ token }: { token: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState("");

    const handleJoin = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/team/join", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, title }),
            });

            if (res.ok) {
                router.push("/console");
            } else {
                const data = await res.json();
                alert(data.error || "Failed to join");
            }
        } catch (error) {
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <div>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Your Role/Title (e.g. Jungler, Analyst)"
                    className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B35] text-center transition-colors"
                />
            </div>
            <button
                onClick={handleJoin}
                disabled={loading}
                className="w-full px-4 py-3 bg-[#FF6B35] text-white font-bold rounded-xl hover:bg-[#E55A25] transition-all disabled:opacity-50 shadow-[0_4px_14px_0_rgba(255,107,53,0.39)]"
            >
                {loading ? "Joining..." : "Accept Invite & Join"}
            </button>
        </div>
    );
}
