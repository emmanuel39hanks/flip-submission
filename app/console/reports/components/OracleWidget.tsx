import React, { useState, useEffect } from 'react';
import { predictOutcomeAction, getScenariosAction } from '../../../actions/oracle';
import { OracleScenario, OraclePrediction } from '../../../lib/oracle-service';
import { CpuChipIcon, ScaleIcon, ArrowTrendingUpIcon, BeakerIcon } from '@heroicons/react/24/outline'; // Outline icons for cleaner look

interface OracleWidgetProps {
    teamId?: string;
}

const OracleWidget = ({ teamId }: OracleWidgetProps) => {
    const [scenarios, setScenarios] = useState<OracleScenario[]>([]);
    const [selectedScenario, setSelectedScenario] = useState<OracleScenario | null>(null);
    const [prediction, setPrediction] = useState<OraclePrediction | null>(null);
    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        getScenariosAction(teamId).then(setScenarios);
    }, [teamId]);

    const handleAnalyze = async (scenario: OracleScenario) => {
        setSelectedScenario(scenario);
        setPrediction(null);
        setLoading(true);

        try {
            const result = await predictOutcomeAction(scenario);
            setPrediction(result);
        } catch (error) {
            console.error("[OracleWidget] Prediction failed:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!mounted) return <div className="animate-pulse bg-white/5 h-64 rounded-xl"></div>;

    return (
        <div className="rounded-xl bg-[#111] border border-white/10 p-6 shadow-2xl relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                        <CpuChipIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white tracking-tight">The Oracle</h3>
                        <p className="text-xs text-gray-500 font-mono">"What If" analysis</p>
                    </div>
                </div>
                {teamId && (
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-[#FF6B35]/10 rounded border border-[#FF6B35]/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#FF6B35] animate-pulse" />
                        <span className="text-[10px] text-[#FF6B35] font-bold tracking-wider">REAL DATA</span>
                    </div>
                )}
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex flex-col items-center justify-center py-12 relative z-10">
                    <div className="w-12 h-12 rounded-full border-2 border-white/10 border-t-white animate-spin mb-4" />
                    <p className="text-sm text-gray-400">Computing probabilities...</p>
                </div>
            )}

            {/* Scenario Selection */}
            {!prediction && !loading && (
                <div className="space-y-3 relative z-10">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Select a scenario to analyze:</p>
                    {scenarios.map((s) => (
                        <button
                            key={s.id}
                            onClick={() => handleAnalyze(s)}
                            className="w-full text-left p-4 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all group"
                        >
                            <div className="font-bold text-gray-200 group-hover:text-white transition-colors text-sm">{s.question}</div>
                            <div className="text-xs text-mono text-gray-500 mt-2 flex items-center gap-2">
                                <span className="bg-black/30 px-1.5 py-0.5 rounded">Context</span>
                                {s.context.playersAliveTeam}v{s.context.playersAliveEnemy} • {s.context.bombPlanted ? "Bomb Down" : "Open"}
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {/* Result Display */}
            {prediction && selectedScenario && !loading && (
                <div className="animate-in fade-in zoom-in-95 duration-300 relative z-10">
                    <button
                        onClick={() => setPrediction(null)}
                        className="text-xs text-gray-500 hover:text-white mb-4 flex items-center gap-1 font-mono"
                    >
                        BACK TO SCENARIOS
                    </button>

                    <h4 className="text-lg font-bold text-white mb-6">
                        {selectedScenario.question}
                    </h4>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-4 rounded-lg bg-white/5 border border-white/5 text-center">
                            <div className="text-[10px] text-gray-500 uppercase font-bold mb-1 tracking-wider">Base Win Rate</div>
                            <div className="text-3xl font-black text-gray-400">
                                {(prediction.originalWinRate * 100).toFixed(0)}%
                            </div>
                        </div>
                        <div className="p-4 rounded-lg bg-white/5 border border-white/10 text-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="text-[10px] text-white uppercase font-bold mb-1 tracking-wider">Scenario Win %</div>
                            <div className={`text-3xl font-black ${prediction.hypotheticalWinRate > 0.5 ? 'text-green-400' : prediction.hypotheticalWinRate > 0.3 ? 'text-yellow-400' : 'text-red-400'}`}>
                                {(prediction.hypotheticalWinRate * 100).toFixed(0)}%
                            </div>
                        </div>
                    </div>

                    <div className="bg-black/40 rounded-lg p-5 border border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                            <ScaleIcon className="w-4 h-4 text-[#FF6B35]" />
                            <span className="text-xs font-bold text-white uppercase tracking-wider">Strategic Analysis</span>
                        </div>
                        <p className="text-sm text-gray-400 leading-relaxed font-light">
                            {prediction.reasoning}
                        </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-[10px] text-gray-600 font-mono uppercase">
                        <div className="flex items-center gap-1.5">
                            <ArrowTrendingUpIcon className="w-3 h-3" />
                            Confidence: {(prediction.confidence * 100).toFixed(0)}%
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => {
                                    // Direct import would act as server component issue if not handled, 
                                    // but DiscordService is client-safe (uses fetch).
                                    // need to import DiscordService at top.
                                    import('../../../lib/discord-service').then(({ DiscordService }) => {
                                        DiscordService.sendMessage({
                                            type: "insight",
                                            priority: prediction.hypotheticalWinRate > 0.5 ? "medium" : "high",
                                            title: "Oracle Prediction: " + selectedScenario.question,
                                            message: prediction.reasoning,
                                            timestamp: new Date().toLocaleTimeString(),
                                            confidence: prediction.confidence === 1 ? 3 : 2
                                        });
                                    });
                                }}
                                className="flex items-center gap-1.5 text-[#5865F2] hover:text-white transition-colors"
                            >
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" /></svg>
                                Broadcast
                            </button>
                            {teamId && <span>Grid Network Active</span>}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OracleWidget;
