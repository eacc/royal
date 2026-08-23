import { useState, useEffect } from 'react';
import Modal from '../common/Modal';

export default function DocumentsModal({ isOpen, taxi, onClose, onSubmit }) {
    const [afocat, setAfocat] = useState('');
    const [review, setReview] = useState('');
    const [extinguisher, setExtinguisher] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen && taxi) {
            setAfocat(taxi.afocatDate ? taxi.afocatDate.split('T')[0] : '');
            setReview(taxi.reviewDate ? taxi.reviewDate.split('T')[0] : '');
            setExtinguisher(taxi.extinguisherDate ? taxi.extinguisherDate.split('T')[0] : '');
        }
    }, [isOpen, taxi]);

    if (!taxi) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const ok = await onSubmit(taxi, {
            afocatDate: afocat || null,
            reviewDate: review || null,
            extinguisherDate: extinguisher || null,
        });
        setSaving(false);
        if (ok) onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Actualizar Documentos y Fechas">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mb-4">
                    <h4 className="font-bold text-blue-900 text-sm">{taxi.plate}</h4>
                    <p className="text-xs text-blue-700">{taxi.model}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Vencimiento AFOCAT</label>
                        <input type="date" className="w-full px-4 py-2 border rounded-lg" value={afocat} onChange={(e) => setAfocat(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Venc. Rev. Técnica</label>
                        <input type="date" className="w-full px-4 py-2 border rounded-lg" value={review} onChange={(e) => setReview(e.target.value)} />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Vencimiento Extintor</label>
                    <input type="date" className="w-full px-4 py-2 border rounded-lg" value={extinguisher} onChange={(e) => setExtinguisher(e.target.value)} />
                </div>
                <button type="submit" disabled={saving}
                    className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60">
                    {saving ? 'Guardando…' : 'Actualizar Documentos'}
                </button>
            </form>
        </Modal>
    );
}
