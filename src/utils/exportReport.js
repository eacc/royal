import * as XLSX from 'xlsx';
import { calculateStatus } from './calculations';
import { STATUS_LABEL } from './constants';

function fmtDate(d) {
    if (!d) return 'Sin registrar';
    return new Date(d).toLocaleDateString('es-PE', { timeZone: 'UTC' });
}

/**
 * Genera y descarga un .xlsx con el estado de mantenimiento y documentos de
 * toda la flota. Pensado para llevar a inspección o mostrarle al dueño.
 */
export function exportFleetReport(taxis) {
    const rows = taxis.map((taxi) => {
        const s = calculateStatus(taxi);
        return {
            'Placa': taxi.plate,
            'Modelo': taxi.model || '',
            'Km Actual': taxi.currentKm ?? '',
            'Estado General': STATUS_LABEL[s.generalStatus],
            'Aceite - Estado': STATUS_LABEL[s.oil.status],
            'Aceite - Próximo Cambio (km)': s.oil.nextChangeKm,
            'Aceite - Km Restantes': s.oil.kmRemaining,
            'Aceite - Días Restantes': s.oil.daysRemaining,
            'Grasa Caja - Estado': STATUS_LABEL[s.grease.status],
            'Grasa Caja - Próximo Cambio (km)': s.grease.nextChangeKm,
            'Grasa Caja - Km Restantes': s.grease.kmRemaining,
            'Grasa Caja - Cambios Restantes': s.grease.changesRemaining,
            'AFOCAT - Estado': STATUS_LABEL[s.afocat.status],
            'AFOCAT - Vence': fmtDate(taxi.afocatDate),
            'Rev. Técnica - Estado': STATUS_LABEL[s.review.status],
            'Rev. Técnica - Vence': fmtDate(taxi.reviewDate),
            'Extintor - Estado': STATUS_LABEL[s.extinguisher.status],
            'Extintor - Vence': fmtDate(taxi.extinguisherDate),
        };
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = Object.keys(rows[0] || {}).map((key) => ({ wch: Math.max(key.length, 14) }));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Estado de Flota');

    const today = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `royal-car-flota-${today}.xlsx`);
}
