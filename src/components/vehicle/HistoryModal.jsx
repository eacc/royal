import { Calendar, Droplet, Filter, Edit, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import { FILTERS } from '../../utils/constants';

export default function HistoryModal({ isOpen, taxi, logs, loading, onClose, onEdit, onDelete }) {
    if (!taxi) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Historial">
            <div className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <h4 className="font-bold text-slate-900">{taxi.plate}</h4>
                    <p className="text-xs text-slate-600">{taxi.model}</p>
                </div>

                {loading ? (
                    <div className="text-center py-8 text-slate-400">Cargando historial…</div>
                ) : logs.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">No hay registros de mantenimiento aún.</div>
                ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {logs.map((log) => (
                            <LogCard key={log.id} log={log} onEdit={() => onEdit(log)} onDelete={() => onDelete(log.id)} />
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
}

function LogCard({ log, onEdit, onDelete }) {
    const nonGreaseFilters = (log.filtersChanged || []).filter((f) => f !== FILTERS.GREASE);
    const hasGrease = (log.filtersChanged || []).includes(FILTERS.GREASE);

    return (
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
            <div className="absolute top-2 right-2 flex gap-1">
                <button onClick={onEdit} className="text-slate-300 hover:text-blue-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100" title="Editar registro">
                    <Edit size={16} />
                </button>
                <button onClick={onDelete} className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100" title="Eliminar registro">
                    <Trash2 size={16} />
                </button>
            </div>
            <div className="flex justify-between items-start mb-2 pr-6">
                <p className="font-bold text-slate-800 flex items-center gap-2">
                    <Calendar size={14} className="text-slate-400" />
                    {new Date(log.date).toLocaleDateString(undefined, { timeZone: 'UTC' })}
                </p>
                <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-mono font-bold">
                    {log.km?.toLocaleString()} km
                </span>
            </div>
            <div className="space-y-2 mt-3 pt-3 border-t border-slate-100">
                <div className="flex items-start gap-2 text-sm text-slate-700">
                    <Droplet size={14} className="text-blue-500 mt-0.5 shrink-0" />
                    <span><span className="font-semibold">Aceite:</span> {log.oilUsed || 'No especificado'}</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                    <Filter size={14} className="text-orange-500 mt-0.5 shrink-0" />
                    <div className="flex flex-wrap gap-1">
                        <span className="font-semibold mr-1">Filtros:</span>
                        {nonGreaseFilters.length > 0
                            ? nonGreaseFilters.map((f) => (
                                <span key={f} className="text-xs bg-orange-50 text-orange-700 px-1.5 py-0.5 rounded border border-orange-100">{f}</span>
                            ))
                            : <span className="text-slate-400 italic">Ninguno</span>}
                    </div>
                </div>
                {hasGrease && (
                    <div className="flex items-center gap-2 text-sm bg-purple-50 text-purple-700 px-2 py-1 rounded border border-purple-200">
                        <Droplet size={14} className="text-purple-600" />
                        <span className="font-bold">Cambio de Grasa de Caja realizado</span>
                    </div>
                )}
            </div>
        </div>
    );
}
