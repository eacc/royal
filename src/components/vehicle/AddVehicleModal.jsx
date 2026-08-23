import { useState } from 'react';
import Modal from '../common/Modal';

const emptyForm = {
    plate: '', model: '', km: '', afocat: '', review: '', extinguisher: '', greaseDate: '',
};

export default function AddVehicleModal({ isOpen, onClose, onSubmit }) {
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        const initialKm = parseInt(form.km, 10);
        if (Number.isNaN(initialKm)) return;

        setSaving(true);
        const ok = await onSubmit({
            plate: form.plate.toUpperCase().trim(),
            model: form.model.trim(),
            currentKm: initialKm,
            lastServiceKm: initialKm,
            lastServiceDate: new Date().toISOString(),
            afocatDate: form.afocat || null,
            reviewDate: form.review || null,
            extinguisherDate: form.extinguisher || null,
            serviceCount: 0,
            lastGreaseDate: form.greaseDate ? new Date(form.greaseDate).toISOString() : new Date().toISOString(),
            lastGreaseKm: initialKm,
            changesSinceGrease: 0,
            createdAt: new Date().toISOString(),
        });
        setSaving(false);

        if (ok) {
            setForm(emptyForm);
            onClose();
        }
    };

    const handleClose = () => {
        setForm(emptyForm);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Nuevo Vehículo">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Placa</label>
                    <input required type="text" className="w-full px-4 py-2 border rounded-lg uppercase" placeholder="ABC-123"
                        value={form.plate} onChange={set('plate')} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Modelo</label>
                    <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="Ej: Toyota Corolla 2020"
                        value={form.model} onChange={set('model')} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Kilometraje Actual</label>
                    <input required type="number" min="0" className="w-full px-4 py-2 border rounded-lg font-mono font-bold" placeholder="50000"
                        value={form.km} onChange={set('km')} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Vencimiento AFOCAT</label>
                        <input type="date" className="w-full px-4 py-2 border rounded-lg" value={form.afocat} onChange={set('afocat')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Venc. Rev. Técnica</label>
                        <input type="date" className="w-full px-4 py-2 border rounded-lg" value={form.review} onChange={set('review')} />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Vencimiento Extintor</label>
                    <input type="date" className="w-full px-4 py-2 border rounded-lg" value={form.extinguisher} onChange={set('extinguisher')} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Último Cambio de Grasa (Opcional)</label>
                    <input type="date" className="w-full px-4 py-2 border rounded-lg" value={form.greaseDate} onChange={set('greaseDate')} />
                    <p className="text-xs text-slate-500 mt-1">Si no se especifica, se usará la fecha actual</p>
                </div>
                <button
                    type="submit"
                    disabled={saving}
                    className="w-full bg-red-700 text-white font-bold py-3 rounded-lg hover:bg-red-600 disabled:opacity-60 shadow-lg shadow-red-900/20"
                >
                    {saving ? 'Guardando…' : 'Agregar Vehículo'}
                </button>
            </form>
        </Modal>
    );
}
