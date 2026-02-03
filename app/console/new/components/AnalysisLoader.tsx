"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import {
    CpuChipIcon,
    CommandLineIcon
} from "@heroicons/react/24/outline";

// Simulation logs for the "terminal" feel
const SYSTEM_LOGS = [
    "Initializing neural network...",
    "Connecting to GRID Esports API...",
    "Handshaking secure stream...",
    "Buffering compilation...",
    "Analyzing historical match data...",
    "Cross-referencing player tendencies...",
    "Detecting map anomalies...",
    "Synthesizing draft strategies...",
    "Optimizing tactical models...",
    "Finalizing report generation..."
];

interface AnalysisLoaderProps {
    onComplete?: () => void;
}

export default function AnalysisLoader({ onComplete }: AnalysisLoaderProps) {
    const [progress, setProgress] = useState(0);
    const [logs, setLogs] = useState<string[]>([]);

    // Simulate progress and logs
    useEffect(() => {
        let logIndex = 0;
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    if (onComplete) setTimeout(onComplete, 500); // Small delay at 100%
                    return 100;
                }
                // Non-linear progress for realism
                const increment = Math.random() * 15;
                return Math.min(prev + increment, 100);
            });

            // Add new logs randomly
            if (Math.random() > 0.3 && logIndex < SYSTEM_LOGS.length) {
                setLogs(prev => [...prev, SYSTEM_LOGS[logIndex]].slice(-5)); // Keep last 5 logs
                logIndex++;
            }
        }, 800);

        return () => clearInterval(interval);
    }, [onComplete]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[500px] w-full max-w-xl mx-auto relative p-8">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-orange-500/5 blur-3xl rounded-full pointer-events-none" />

            {/* Main Scanner Visual */}
            <div className="relative mb-12">
                {/* Outer Ring */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="w-48 h-48 rounded-full border border-[rgba(255,255,255,0.05)] border-t-[#FF6B35] border-r-[rgba(255,255,255,0.05)]"
                />

                {/* Inner Ring */}
                <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-4 rounded-full border border-[rgba(255,255,255,0.05)] border-b-[#FF6B35]/50"
                />

                {/* Center Pulse & Percentage */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                        animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-32 h-32 rounded-full bg-[#FF6B35]/5 flex flex-col items-center justify-center backdrop-blur-sm border border-[#FF6B35]/20 z-10"
                    >
                        <span className="text-4xl font-black text-white tracking-tighter">
                            {Math.floor(progress)}
                            <span className="text-base text-[#FF6B35] ml-1">%</span>
                        </span>
                        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mt-1">Scanning</span>
                    </motion.div>
                </div>
            </div>

            {/* Terminal Output - Added more spacing above */}
            <div className="w-full max-w-lg mt-8 bg-black/40 backdrop-blur-md rounded-xl border border-[rgba(255,255,255,0.05)] p-5 font-mono text-xs h-40 flex flex-col justify-end overflow-hidden shadow-2xl relative group">
                {/* Decoration: Top Bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#FF6B35]/20" />
                {/* Scanline effect */}
                <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.02)_50%,transparent_50%)] bg-[length:100%_4px] pointer-events-none" />

                <div className="flex items-center gap-2 text-gray-400 mb-2 pb-2 border-b border-white/5 uppercase tracking-widest text-[10px]">
                    <CommandLineIcon className="w-3 h-3" />
                    System Protocol v.2.0.4
                </div>

                <div className="space-y-1 relative z-10">
                    <AnimatePresence mode="popLayout">
                        {logs.map((log, i) => (
                            <motion.div
                                key={`${log}-${i}`}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-gray-400"
                            >
                                <span className="text-[#FF6B35] mr-2">➜</span>
                                {log}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    <motion.div
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ repeat: Infinity, duration: 0.8 }}
                        className="text-[#FF6B35]"
                    >
                        _
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
