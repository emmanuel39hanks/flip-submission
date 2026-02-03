import GridWidget from "../../../components/GridWidget";

interface MapTendenciesProps {
    matchId?: string;
}

export default function MapTendencies({ matchId }: MapTendenciesProps) {
    return (
        <div className="bg-[#1A1A1A] border border-white/5 rounded-2xl p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Live Map & Heatmap</h3>
                <span className="flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold bg-[#FF6B35]/10 text-[#FF6B35] uppercase tracking-wider border border-[#FF6B35]/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#FF6B35] animate-pulse" />
                    Live Feed
                </span>
            </div>

            {/* 
                Map Schematic Visualization
            */}
            <div className="flex-1 min-h-[450px] rounded-xl overflow-hidden bg-black/40 border border-white/5 relative group">
                {matchId ? (
                    <GridWidget
                        type="series-map-schematic"
                        id={matchId}
                        scopeType="series"
                        theme={{
                            widgetContainer: {
                                backgroundColor: "transparent",
                                border: "none",
                            }
                        }}
                        className="h-full w-full"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-600">
                        Map data unavailable
                    </div>
                )}
            </div>

            {/* Overlay Explainer */}
            <div className="mt-4 bg-[#0A0A0A] px-4 py-3 rounded-xl border border-white/5 flex items-center gap-3 shadow-inner">
                <div className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse shadow-[0_0_8px_rgba(255,107,53,0.5)] flex-shrink-0"></div>
                <p className="text-[10px] text-gray-400 leading-tight">
                    <span className="text-[#FF6B35] font-bold">LIVE METADATA:</span> Real-time player positioning, smoke deployments, and bomb state overlays powered by GRID.
                </p>
            </div>
        </div>
    );
}
