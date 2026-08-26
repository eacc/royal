import { useState, useEffect } from 'react';
import { Calendar, Gauge, Droplet, Filter, Wind } from 'lucide-react';
import Modal from '../common/Modal';
import { FILTERS, GREASE_CHANGES_LIMIT } from '../../utils/constants';

export default function MaintenanceModal({ isOpen, taxi, onClose, onSubmit }) {
    const [km, setKm] = useState('');
    const [date, setDate] = useState('');
    const [oil, setOil] = useState('');
    const [filters, setFilters] = useState({ oilFilter: true, airFilter: false, fuelFilter: false });
    const [grease, setGrease] = useState(false);
    const [greaseDate, setGreaseDate] = useState('');
    const [saving, setSaving] = useState(false);

    // Reinicializa el formulario cada vez que se abre para un taxi distinto.
    useEffect(() => {
        if (isOpen && taxi) {
            setKm(String(taxi.currentKm ?? ''));
            setDate(new Date().toISOString().split('T')[0]);
            setOil('');
            setFilters({ oilFilter: true, airFilter: false, fuelFilter: false });
            setGrease(false);
            setGreaseDate(taxi.lastGreaseDate ? taxi.lastGreaseDate.split('T')[0] : '');
        }
    }, [isOpen, taxi]);

    if (!taxi) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newKm = parseInt(km, 10);
        if (Number.isNaN(newKm)) return;

        const activeFilters = [];
        if (filters.oilFilter) activeFilters.push(FILTERS.OIL);
        if (filters.airFilter) activeFilters.push(FILTERS.AIR);
        if (filters.fuelFilter) activeFilters.push(FILTERS.FUEL);
        if (grease) activeFilters.push(FILTERS.GREASE);

        const isoDate = date ? new Date(date).toISOString() : new Date().toISOString();

        setSaving(true);
        const ok = await onSubmit(taxi, {
            date: isoDate,
            km: newKm,
            oilUsed: oil,
            filtersChanged: activeFilters,
            type: 'maintenance',
        });
        setSaving(false);
        if (ok) onClose();
    };

    const changesSinceGrease = taxi.changesSinceGrease || 0;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Registrar Mantenimiento">
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <h4 className="font-bold text-slate-900">{taxi.plate}</h4>
                    <p className="text-xs text-slate-600">{taxi.model}</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Fecha de Mantenimiento</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input required type="date" className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg"
                            value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">1. Kilometraje</label>
                    <div className="relative">
                        <Gauge className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input required type="number" min={taxi.currentKm || 0}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono font-bold"
                            value={km} onChange={(e) => setKm(e.target.value)} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">2. Aceite Utilizado</label>
                    <div className="relative">
                        <Droplet className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input type="text" placeholder="Ej: Castrol 10W-30" className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg"
                            value={oil} onChange={(e) => setOil(e.target.value)} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">3. Filtros Cambiados</label>
                    <div className="space-y-2">
                        <FilterCheckbox icon={Filter} label="Filtro de Aceite" checked={filters.oilFilter}
                            onChange={(v) => setFilters((f) => ({ ...f, oilFilter: v }))} />
                        <FilterCheckbox icon={Wind} label="Filtro de Aire" checked={filters.airFilter}
                            onChange={(v) => setFilters((f) => ({ ...f, airFilter: v }))} />
                        <FilterCheckbox icon={Droplet} label="Filtro de Combustible" checked={filters.fuelFilter}
                            onChange={(v) => setFilters((f) => ({ ...f, fuelFilter: v }))} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">4. Grasa de Caja</label>
                    <label className={`flex items-center p-3 border rounded-lg cursor-pointer hover:bg-slate-50 ${changesSinceGrease >= GREASE_CHANGES_LIMIT ? 'bg-red-50 border-red-300' : changesSinceGrease >= GREASE_CHANGES_LIMIT - 1 ? 'bg-yellow-50 border-yellow-200' : ''
                        }`}>
                        <input type="checkbox" className="w-5 h-5 text-blue-600 rounded" checked={grease}
                            onChange={(e) => setGrease(e.target.checked)} />
                        <span className="ml-3 flex items-center gap-2 text-sm font-medium text-slate-700">
                            <Droplet size={16} className="text-purple-600" />
                            Cambio de Grasa de Caja
                            <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${changesSinceGrease >= GREASE_CHANGES_LIMIT ? 'text-red-700 bg-red-100 animate-pulse' :
                                changesSinceGrease >= GREASE_CHANGES_LIMIT - 1 ? 'text-yellow-700 bg-yellow-100' :
                                    'text-purple-700 bg-purple-100'
                                }`}>
                                {changesSinceGrease} / {GREASE_CHANGES_LIMIT} cambios
                            </span>
                        </span>
                    </label>
                </div>

                <button type="submit" disabled={saving}
                    className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 disabled:opacity-60 shadow-lg shadow-green-900/20">
                    {saving ? 'Guardando…' : 'Guardar'}
                </button>
            </form>
        </Modal>
    );
}

function FilterCheckbox({ icon: Icon, label, checked, onChange }) {
    return (
        <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
            <input type="checkbox" className="w-5 h-5 text-blue-600 rounded" checked={checked}
                onChange={(e) => onChange(e.target.checked)} />
            <span className="ml-3 flex items-center gap-2 text-sm font-medium text-slate-700">
                <Icon size={16} /> {label}
            </span>
        </label>
    );
}
