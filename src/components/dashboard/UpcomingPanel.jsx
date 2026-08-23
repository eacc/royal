import { useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

const COLLAPSED_LIMIT = 5;

export default function UpcomingPanel({ items }) {
    const [expanded, setExpanded] = useState(false);

    if (items.length === 0) {
        return (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-full">
                    <AlertTriangle size={18} className="text-green-600" />
                </div>
                <p className="text-sm text-green-800 font-medium">Toda la flota está al día. No hay vencimientos próximos.</p>
            </div>
        );
    }

    const visibleItems = expanded ? items : items.slice(0, COLLAPSED_LIMIT);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-6 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <AlertTriangle size={16} className="text-red-600" />
                    Próximos Vencimientos
                </h2>
                <span className="text-xs text-slate-400 font-medium">{items.length} pendiente(s)</span>
            </div>

            <div className="divide-y divide-slate-100">
                {visibleItems.map((item, i) => (
                    <div key={`${item.taxiId}-${item.kind}-${i}`} className="px-4 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">
                                {item.plate} <span className="font-normal text-slate-400">· {item.label}</span>
                            </p>
                            <p className="text-xs text-slate-500 truncate">{item.detail}</p>
                        </div>
                        <StatusBadge status={item.status} />
                    </div>
                ))}
            </div>

            {items.length > COLLAPSED_LIMIT && (
                <button
                    onClick={() => setExpanded((v) => !v)}
                    className="w-full py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 flex items-center justify-center gap-1 transition-colors"
                >
                    {expanded ? <>Ver menos <ChevronUp size={14} /></> : <>Ver {items.length - COLLAPSED_LIMIT} más <ChevronDown size={14} /></>}
                </button>
            )}
        </div>
    );
}
