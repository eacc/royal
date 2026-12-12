import { useMemo } from 'react';
import { Car, Settings, FileText, History, Trash2, Droplet, ShieldCheck, Flame } from 'lucide-react';
import { calculateStatus } from '../../utils/calculations';
import StatusBadge from '../common/StatusBadge';

export default function TaxiCard({ taxi, onMaintenance, onDelete, onViewHistory, onUpdateDocs }) {
    // Se calcula una sola vez por render de la tarjeta (antes se calculaba
    // también en el filtrado de la lista y en las stats: 2-3 veces por taxi).
    const status = useMemo(() => calculateStatus(taxi), [taxi]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                        <div className="bg-slate-100 p-2 rounded-lg">
                            <Car size={18} className="text-slate-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 leading-tight">{taxi.plate}</h3>
                            <p className="text-xs text-slate-500">{taxi.model || 'Sin modelo'}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => onDelete(taxi.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-1"
                        title="Eliminar vehículo"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-2">{(taxi.currentKm ?? 0).toLocaleString()} km actuales</p>
                <p className="text-xs text-slate-400 font-mono">{status.oil.daysRemaining} días para próximo cambio de aceite</p>
            </div>

            <div className="p-4 space-y-2.5 flex-1">
                <StatusRow icon={Droplet} label="Aceite" status={status.oil.status}
                    detail={detailOil(status.oil)} />
                <StatusRow icon={Settings} label="Grasa de Caja" status={status.grease.status}
                    detail={detailGrease(status.grease)} />
                <StatusRow icon={ShieldCheck} label="AFOCAT" status={status.afocat.status}
                    detail={detailDoc(status.afocat)} />
                <StatusRow icon={FileText} label="Rev. Técnica" status={status.review.status}
                    detail={detailDoc(status.review)} />
                <StatusRow icon={Flame} label="Extintor" status={status.extinguisher.status}
                    detail={detailDoc(status.extinguisher)} />
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 grid grid-cols-3 gap-2">
                <button
                    onClick={() => onMaintenance(taxi)}
                    className="flex flex-col items-center gap-1 py-2 rounded-lg text-slate-600 hover:bg-white hover:shadow-sm transition-all text-xs font-medium"
                >
                    <Settings size={16} /> Mantenim.
                </button>
                <button
                    onClick={() => onUpdateDocs(taxi)}
                    className="flex flex-col items-center gap-1 py-2 rounded-lg text-slate-600 hover:bg-white hover:shadow-sm transition-all text-xs font-medium"
                >
                    <FileText size={16} /> Documentos
                </button>
                <button
                    onClick={() => onViewHistory(taxi)}
                    className="flex flex-col items-center gap-1 py-2 rounded-lg text-slate-600 hover:bg-white hover:shadow-sm transition-all text-xs font-medium"
                >
                    <History size={16} /> Historial
                </button>
            </div>
        </div>
    );
}

function StatusRow({ icon: Icon, label, status, detail }) {
    return (
        <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm text-slate-600 min-w-0">
                <Icon size={14} className="shrink-0 text-slate-400" />
                <span className="truncate">{label}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-slate-400 font-mono">{detail}</span>
                <StatusBadge status={status} />
            </div>
        </div>
    );
}

function detailOil({ nextChangeKm, kmRemaining, daysRemaining }) {
    if (kmRemaining <= 0 || daysRemaining <= 0) return 'vencido';
    return `próx. ${nextChangeKm.toLocaleString()} km`;
}
function detailGrease({ nextChangeKm, kmRemaining, changesRemaining }) {
    if (kmRemaining <= 0 || changesRemaining <= 0) return 'vencido';
    return `próx. ${nextChangeKm.toLocaleString()} km`;
}
function detailDoc({ daysRemaining }) {
    if (daysRemaining === null) return 'sin fecha';
    if (daysRemaining < 0) return 'vencido';
    return `${daysRemaining} d`;
}
