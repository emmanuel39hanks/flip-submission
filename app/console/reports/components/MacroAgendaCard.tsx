
import React from 'react';
import { MacroAgendaItem } from '../../../lib/macro-service';
import {
    FlagIcon,
    CurrencyDollarIcon,
    EyeIcon,
    UserGroupIcon,
    ExclamationCircleIcon
} from '@heroicons/react/24/solid';

const MacroAgendaCard = ({ agenda }: { agenda: MacroAgendaItem }) => {
    const getIcon = () => {
        switch (agenda.category) {
            case 'Objectives': return <FlagIcon className="w-5 h-5 text-blue-400" />;
            case 'Economy': return <CurrencyDollarIcon className="w-5 h-5 text-yellow-400" />;
            case 'Vision': return <EyeIcon className="w-5 h-5 text-purple-400" />;
            case 'Teamfight': return <UserGroupIcon className="w-5 h-5 text-red-400" />;
            default: return <ExclamationCircleIcon className="w-5 h-5 text-gray-400" />;
        }
    };

    return (
        <div className="flex items-start gap-4 p-5 rounded-xl bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] hover:border-[#FF6B35]/30 transition-all group shadow-sm hover:shadow-md">
            <div className="mt-1 p-2.5 rounded-lg bg-black/40 group-hover:bg-[#FF6B35]/20 group-hover:text-[#FF6B35] transition-colors">
                {getIcon()}
            </div>
            <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-white text-base group-hover:text-[#FF6B35] transition-colors">{agenda.title}</h4>
                    <span className={`text-[10px] font-black uppercase px-2 py-1 rounded tracking-wider ${agenda.severity === 'high' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                        agenda.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                            'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                        }`}>
                        {agenda.severity}
                    </span>
                </div>
                <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed">
                    {agenda.description}
                </p>
            </div>
        </div>
    );
};

export default MacroAgendaCard;
