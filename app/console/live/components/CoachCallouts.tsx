"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    SignalIcon,
    ChatBubbleLeftRightIcon,
    WifiIcon,
    BoltIcon,
    ClockIcon,
    ShieldCheckIcon,
    CheckCircleIcon
} from "@heroicons/react/24/outline";
import { useState, useEffect } from "react";
import { DiscordService, DiscordConfig, DiscordMessage } from "../../../lib/discord-service";
import Link from "next/link";

// Discord Logo SVG
const DiscordIcon = () => (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
    </svg>
);

interface Callout {
    id: number;
    priority: "high" | "med" | "low";
    title: string;
    message: string;
    timestamp: string;
    status: "pending" | "sent" | "discord";
}

const initialCallouts: Callout[] = [
    {
        id: 1,
        priority: "high",
        title: "CRITICAL: B-SITE EXECUTE",
        message: "Multiple footsteps B Main. Sova Drone active. ROTATE IMMEDIATELY.",
        timestamp: "01:22",
        status: "pending"
    },
    {
        id: 2,
        priority: "med",
        title: "Lurker Detected",
        message: "Sound cue A Link. Possible flank. Cypher, camera mid now.",
        timestamp: "00:45",
        status: "pending"
    },
    {
        id: 3,
        priority: "low",
        title: "Economy Check",
        message: "Enemy low funds ($24k). Expect pistols or Marshall force.",
        timestamp: "00:15",
        status: "sent"
    }
];

export default function CoachCallouts() {
    const [messages, setMessages] = useState<Callout[]>(initialCallouts);
    const [sendingId, setSendingId] = useState<number | null>(null);
    const [discordConfig, setDiscordConfig] = useState<DiscordConfig | null>(null);
    const [sendToDiscord, setSendToDiscord] = useState(false);
    const [customMessage, setCustomMessage] = useState("");

    // Load Discord config on mount
    useEffect(() => {
        const config = DiscordService.getConfig();
        setDiscordConfig(config);
        if (config?.connected) {
            setSendToDiscord(true);
        }
    }, []);

    const transmitCallout = async (callout: Callout) => {
        setSendingId(callout.id);

        // If Discord is enabled and connected, send to Discord
        if (sendToDiscord && discordConfig?.connected) {
            const discordMessage: DiscordMessage = {
                type: "callout",
                priority: callout.priority === "med" ? "medium" : callout.priority,
                title: callout.title,
                message: callout.message,
                timestamp: new Date().toISOString()
            };

            const result = await DiscordService.sendMessage(discordMessage);

            if (result.success) {
                setMessages(prev => prev.map(msg =>
                    msg.id === callout.id ? { ...msg, status: "discord" as const } : msg
                ));
            } else {
                // Fallback to regular sent
                setMessages(prev => prev.map(msg =>
                    msg.id === callout.id ? { ...msg, status: "sent" as const } : msg
                ));
            }
        } else {
            // Regular transmit simulation
            await new Promise(resolve => setTimeout(resolve, 800));
            setMessages(prev => prev.map(msg =>
                msg.id === callout.id ? { ...msg, status: "sent" as const } : msg
            ));
        }

        setSendingId(null);
    };

    const handleTransmit = (id: number) => {
        const callout = messages.find(m => m.id === id);
        if (callout) {
            transmitCallout(callout);
        }
    };

    const handleSendCustom = async () => {
        if (!customMessage.trim()) return;

        const newCallout: Callout = {
            id: Date.now(),
            priority: "med",
            title: "Custom Callout",
            message: customMessage,
            timestamp: new Date().toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
            status: "pending"
        };

        setMessages(prev => [newCallout, ...prev]);
        setCustomMessage("");

        // Auto-send if Discord is enabled
        if (sendToDiscord && discordConfig?.connected) {
            transmitCallout(newCallout);
        }
    };

    const handleQuickAction = async (title: string, message: string, priority: "high" | "med" | "low") => {
        const newCallout: Callout = {
            id: Date.now(),
            priority: priority,
            title: title,
            message: message,
            timestamp: new Date().toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
            status: "pending"
        };

        setMessages(prev => [newCallout, ...prev]);

        // Auto-send if Discord is enabled
        if (sendToDiscord && discordConfig?.connected) {
            transmitCallout(newCallout);
        }
    };

    return (
        <div className="flex flex-col h-[500px] bg-[#1C1E26]/80 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden shadow-lg">
            {/* Header: Status Panel */}
            <div className="p-4 border-b border-white/5 bg-black/20">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <ChatBubbleLeftRightIcon className="w-4 h-4 text-[#C2F84F]" />
                        Tactical Comms
                    </h3>
                    <div className="flex items-center gap-2">
                        {/* Discord Status */}
                        {discordConfig?.connected ? (
                            <button
                                onClick={() => setSendToDiscord(!sendToDiscord)}
                                className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold transition-all ${sendToDiscord
                                    ? "bg-[#5865F2]/20 text-[#5865F2] border border-[#5865F2]/30"
                                    : "bg-white/5 text-gray-500 border border-white/10"
                                    }`}
                            >
                                <DiscordIcon />
                                {sendToDiscord ? `#${discordConfig.textChannelName}` : "Discord Off"}
                            </button>
                        ) : (
                            <Link
                                href="/console/settings"
                                className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#5865F2]/10 text-[#5865F2] text-[10px] font-bold border border-[#5865F2]/20 hover:bg-[#5865F2]/20 transition-all"
                            >
                                <DiscordIcon />
                                Connect
                            </Link>
                        )}
                        <div className="flex items-center gap-2 px-2 py-1 rounded bg-[#C2F84F]/10 border border-[#C2F84F]/20">
                            <WifiIcon className="w-3 h-3 text-[#C2F84F] animate-pulse" />
                            <span className="text-[10px] font-bold text-[#C2F84F] uppercase tracking-wider">Connected</span>
                        </div>
                    </div>
                </div>

                {/* Quick Actions Grid */}
                <div className="grid grid-cols-3 gap-2">
                    <button
                        onClick={() => handleQuickAction("TIMEOUT", "Requesting Immediate Timeout", "high")}
                        className="flex flex-col items-center justify-center p-2 rounded bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all group active:scale-95"
                    >
                        <BoltIcon className="w-4 h-4 text-yellow-500 mb-1 group-hover:scale-110 transition-transform" />
                        <span className="text-[10px] font-bold text-gray-400 group-hover:text-white">TIMEOUT</span>
                    </button>
                    <button
                        onClick={() => handleQuickAction("SAVE", "Call: TEAM SAVE - Preserve Economy", "high")}
                        className="flex flex-col items-center justify-center p-2 rounded bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all group active:scale-95"
                    >
                        <ShieldCheckIcon className="w-4 h-4 text-blue-500 mb-1 group-hover:scale-110 transition-transform" />
                        <span className="text-[10px] font-bold text-gray-400 group-hover:text-white">SAVE</span>
                    </button>
                    <button
                        onClick={() => handleQuickAction("RUSH", "Call: TEAM RUSH - Execute Site Immediately", "high")}
                        className="flex flex-col items-center justify-center p-2 rounded bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all group active:scale-95"
                    >
                        <ClockIcon className="w-4 h-4 text-red-500 mb-1 group-hover:scale-110 transition-transform" />
                        <span className="text-[10px] font-bold text-gray-400 group-hover:text-white">RUSH</span>
                    </button>
                </div>

                {/* Hype & Reactions */}
                <div className="mt-3 border-t border-white/5 pt-3">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                        <span className="text-purple-400">⚡</span> Reactions
                    </h3>
                    <div className="grid grid-cols-4 gap-2">
                        <button
                            onClick={() => handleQuickAction("CLUTCH", "OH MY GOD! WHAT A CLUTCH! INSANE!", "high")}
                            className="p-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded font-bold text-[10px] uppercase transition-all hover:scale-105 active:scale-95"
                        >
                            🔥 Clutch
                        </button>
                        <button
                            onClick={() => handleQuickAction("ACE", "ACE! ACE! ACE! CLEAN SWEEP!", "high")}
                            className="p-1.5 bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 border border-pink-500/30 rounded font-bold text-[10px] uppercase transition-all hover:scale-105 active:scale-95"
                        >
                            💎 Ace
                        </button>
                        <button
                            onClick={() => handleQuickAction("SHEESH", "SHEEEEEESH! THAT AIM IS CRISP!", "med")}
                            className="p-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded font-bold text-[10px] uppercase transition-all hover:scale-105 active:scale-95"
                        >
                            😤 Sheesh
                        </button>
                        <button
                            onClick={() => handleQuickAction("NT", "Nice try. Good effort. Next round is ours.", "low")}
                            className="p-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded font-bold text-[10px] uppercase transition-all hover:scale-105 active:scale-95"
                        >
                            💙 NT
                        </button>
                    </div>
                </div>
            </div>

            {/* Terminal Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono">
                {messages.map((callout) => {
                    const isSent = callout.status === "sent";
                    const isDiscord = callout.status === "discord";
                    const isSending = sendingId === callout.id;

                    return (
                        <motion.div
                            key={callout.id}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: isSent || isDiscord ? 0.6 : 1, x: 0 }}
                            className={`relative group bg-white/5 border ${callout.priority === 'high' ? 'border-l-red-500 border-y-white/5 border-r-white/5' : 'border-white/5'
                                } ${callout.priority === 'high' ? 'border-l-2' : ''
                                } p-3 rounded hover:bg-white/[0.08] transition-all`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-[10px] font-bold px-1.5 rounded uppercase ${callout.priority === "high" ? "bg-red-500/20 text-red-500" :
                                    callout.priority === "med" ? "bg-yellow-500/20 text-yellow-500" :
                                        "bg-blue-500/20 text-blue-500"
                                    }`}>
                                    {callout.priority} PRIORITY
                                </span>
                                <span className="text-[10px] text-gray-500">{callout.timestamp}</span>
                            </div>

                            <p className="text-xs font-bold text-gray-300 mb-3 leading-relaxed">
                                <span className="text-white select-all">"{callout.message}"</span>
                            </p>

                            {/* Actions Line */}
                            <div className="flex justify-end gap-2 border-t border-white/5 pt-2">
                                <button
                                    disabled={isSent || isDiscord || isSending}
                                    onClick={() => handleTransmit(callout.id)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${isDiscord
                                        ? "text-[#5865F2] cursor-default"
                                        : isSent
                                            ? "text-[#C2F84F] cursor-default"
                                            : "bg-[#C2F84F] text-black hover:bg-[#b0e640] shadow-[0_0_15px_rgba(194,248,79,0.2)] hover:shadow-[0_0_20px_rgba(194,248,79,0.4)]"
                                        }`}
                                >
                                    {isDiscord || isSent ? (
                                        <>
                                            <DiscordIcon />
                                            SENT TO DISCORD
                                        </>
                                    ) : isSending ? (
                                        <>
                                            <SignalIcon className="w-3 h-3 animate-ping" />
                                            {sendToDiscord ? "SENDING..." : "TRANSMITTING..."}
                                        </>
                                    ) : (
                                        <>
                                            {sendToDiscord && discordConfig?.connected ? (
                                                <DiscordIcon />
                                            ) : (
                                                <SignalIcon className="w-3 h-3" />
                                            )}
                                            {sendToDiscord && discordConfig?.connected ? "SEND TO DISCORD" : "TRANSMIT"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-white/5 bg-black/20">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendCustom()}
                        placeholder="Type custom callout..."
                        className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#C2F84F]/50 transition-colors font-mono"
                    />
                    <button
                        onClick={handleSendCustom}
                        disabled={!customMessage.trim()}
                        className="px-4 py-2 bg-[#C2F84F] text-black rounded text-xs font-bold disabled:opacity-30 hover:bg-[#b0e640] transition-all"
                    >
                        Send
                    </button>
                </div>
                {sendToDiscord && discordConfig?.connected && (
                    <p className="text-[10px] text-[#5865F2] mt-2 flex items-center gap-1">
                        <DiscordIcon />
                        Messages will be sent to #{discordConfig.textChannelName}
                    </p>
                )}
            </div>
        </div>
    );
}
