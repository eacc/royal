import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { FILTERS } from '../../utils/constants';

const ALL_FILTERS = [FILTERS.OIL, FILTERS.AIR, FILTERS.FUEL, FILTERS.GREASE];

export default function EditHistoryModal({ isOpen, log, onClose, onSubmit }) {
    const [date, setDate] = useState('');
    const [km, setKm] = useState('');
    const [oil, setOil] = useState('');
    const [selectedFilters, setSelectedFilters] = useState([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen && log) {
            setDate(log.date ? log.date.split('T')[0] : '');
            setKm(String(log.km ?? ''));
            setOil(log.oilUsed || '');
            setSelectedFilters(log.filtersChanged || []);
        }
    }, [isOpen, log]);

    if (!log) return null;

    const toggleFilter = (name) => {
        setSelectedFilters((prev) => (prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const parsedKm = parseInt(km, 10);
        if (Number.isNaN(parsedKm)) return;

        setSaving(true);
        const ok = await onSubmit(log.id, {
            date: date ? new Date(date).toISOString() : log.date,
            km: parsedKm,
            oilUsed: oil,
            filtersChanged: selectedFilters,
        });
        setSaving(false);
        if (ok) onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Editar Registro de Mantenimiento">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Fecha</label>
                    <input required type="date" className="w-full px-4 py-2 border rounded-lg" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Kilometraje</label>
                    <input required type="number" min="0" className="w-full px-4 py-2 border rounded-lg font-mono font-bold" value={km} onChange={(e) => setKm(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Aceite Utilizado</label>
                    <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="Ej: Castrol 10W-30" value={oil} onChange={(e) => setOil(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Filtros Cambiados</label>
                    <div className="space-y-2">
                        {ALL_FILTERS.map((name) => (
                            <label key={name} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
                                <input type="checkbox" className="w-5 h-5 text-blue-600 rounded"
                                    checked={selectedFilters.includes(name)} onChange={() => toggleFilter(name)} />
                                <span className="ml-3 text-sm font-medium text-slate-700">{name}</span>
                            </label>
                        ))}
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                        Nota: si cambias si este registro cuenta como "cambio de grasa de caja", el contador de la
                        flota se recalcula automáticamente al guardar.
                    </p>
                </div>
                <button type="submit" disabled={saving}
                    className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60">
                    {saving ? 'Guardando…' : 'Guardar Cambios'}
                </button>
            </form>
        </Modal>
    );
}
