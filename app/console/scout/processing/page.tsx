"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, Database, BrainCircuit, FileText } from "lucide-react";

const STEPS = [
    { label: "Connecting to GRID Data Feed...", icon: Database, duration: 1000 },
    { label: "Extracting Last 5 Series History...", icon: Database, duration: 1500 },
    { label: "Analzying Draft DNA & Pick Patterns...", icon: BrainCircuit, duration: 2000 },
    { label: "Visualizing Map Tendencies...", icon: TargetIcon, duration: 1000 }, // Placeholder icon logic below
    { label: "Generating Final Report...", icon: FileText, duration: 800 }
];

function TargetIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
        </svg>
    )
}

export default function ProcessingPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const teamName = searchParams.get('team') || "Unknown Team";

    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        let stepIndex = 0;

        const runSteps = async () => {
            for (const step of STEPS) {
                setCurrentStep(stepIndex);
                await new Promise(r => setTimeout(r, step.duration));
                stepIndex++;
            }

            // Demo Resolution Logic:
            // For this hackathon demo, we map searches to our known valid data source (Gen.G ID: 47558)
            // In production, this would call an API to search for the team ID by name.
            let resolvedId = "47558";
            if (teamName.toLowerCase().includes("t1")) resolvedId = "47558"; // Mapping for demo flow

            // Redirect to the Scouting Dashboard
            router.push(`/console/scout/${resolvedId}`);
        };

        runSteps();
    }, [router, teamName]);

    return (
        <div className="h-full flex flex-col items-center justify-center relative bg-[#0B0C10]">
            {/* Grid Background */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

            <div className="w-full max-w-md relative z-10 px-6">
                <div className="text-center mb-12">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        className="inline-block mb-6"
                    >
                        <div className="w-16 h-16 rounded-full border-t-4 border-r-4 border-[#C2F84F] border-b-transparent border-l-transparent" />
                    </motion.div>
                    <h2 className="text-2xl font-bold text-white mb-2">Scouting <span className="text-[#C2F84F]">{teamName}</span></h2>
                    <p className="text-gray-500 text-sm uppercase tracking-widest font-mono">Agentic Analysis In Progress</p>
                </div>

                <div className="space-y-4">
                    {STEPS.map((step, index) => {
                        const isCompleted = index < currentStep;
                        const isCurrent = index === currentStep;
                        const Icon = step.icon;

                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: isCurrent || isCompleted ? 1 : 0.3, x: 0 }}
                                className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${isCurrent
                                    ? "bg-white/5 border-[#C2F84F]/30"
                                    : "border-transparent"
                                    }`}
                            >
                                <div className={`
                                    w-8 h-8 rounded-full flex items-center justify-center
                                    ${isCompleted ? "bg-[#C2F84F]/20 text-[#C2F84F]" : isCurrent ? "bg-white/10 text-white animate-pulse" : "bg-white/5 text-gray-600"}
                                `}>
                                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                                </div>
                                <span className={`text-sm font-medium ${isCurrent ? "text-white" : "text-gray-500"}`}>
                                    {step.label}
                                </span>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
