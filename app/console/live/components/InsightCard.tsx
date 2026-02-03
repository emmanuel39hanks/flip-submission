
import React from 'react';
import { Insight } from '../../../lib/insight-engine';
import { LightBulbIcon, ExclamationTriangleIcon, ChartBarIcon, ShieldCheckIcon } from '@heroicons/react/24/solid';

const InsightCard = ({ insight }: { insight: Insight }) => {
    const getIcon = () => {
        switch (insight.type) {
            case 'efficiency': return <ChartBarIcon className="w-5 h-5" />;
            case 'survival': return <ShieldCheckIcon className="w-5 h-5" />;
            case 'impact': return <LightBulbIcon className="w-5 h-5" />;
            default: return <ExclamationTriangleIcon className="w-5 h-5" />;
        }
    };

    const getColor = () => {
        switch (insight.severity) {
            case 'critical': return 'border-red-500/50 bg-red-500/10 text-red-500';
            case 'high': return 'border-orange-500/50 bg-orange-500/10 text-orange-500';
            case 'medium': return 'border-yellow-500/50 bg-yellow-500/10 text-yellow-500';
            case 'low': return 'border-[#C2F84F]/50 bg-[#C2F84F]/10 text-[#C2F84F]';
            default: return 'border-gray-500/50 bg-gray-500/10 text-gray-500';
        }
    };

    return (
        <div className={`rounded-xl border p-4 backdrop-blur-sm ${getColor()} transition-all hover:scale-[1.02]`}>
            <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                    {getIcon()}
                    <h4 className="font-bold text-sm uppercase tracking-wider">{insight.title}</h4>
                </div>
                <div className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/20">
                    {insight.dataPoint}
                </div>
            </div>

            <p className="text-sm text-white/80 mb-3 leading-relaxed">
                {insight.description}
            </p>

            <div className="bg-black/20 rounded p-2 text-xs border border-white/5 flex items-start gap-2">
                <span className="font-bold text-white/60">ACTION:</span>
                <span className="text-white/90 italic">{insight.action}</span>
            </div>
        </div>
    );
};

export default InsightCard;
