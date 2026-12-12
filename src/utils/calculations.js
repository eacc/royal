import {
    OIL_KM_LIMIT, OIL_DAYS_LIMIT, OIL_KM_WARNING, OIL_DAYS_WARNING,
    GREASE_KM_LIMIT, GREASE_CHANGES_LIMIT, GREASE_KM_WARNING, GREASE_CHANGES_WARNING,
    DOC_DAYS_WARNING, STATUS,
} from './constants';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function daysSince(dateStr) {
    if (!dateStr) return 0;
    const past = new Date(dateStr);
    const now = new Date();
    return Math.floor((now - past) / MS_PER_DAY);
}

function daysUntil(dateStr) {
    if (!dateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    return Math.round((target - today) / MS_PER_DAY);
}

/** Estado del cambio de aceite de motor: vence por km O por tiempo, lo que llegue primero. */
export function getOilStatus(currentKm, lastServiceKm, lastServiceDate) {
    const kmSince = Math.max(0, (currentKm ?? 0) - (lastServiceKm ?? 0));
    const kmRemaining = OIL_KM_LIMIT - kmSince;
    const daysElapsed = daysSince(lastServiceDate);
    const daysRemaining = OIL_DAYS_LIMIT - daysElapsed;

    let status = STATUS.OK;
    if (kmRemaining <= 0 || daysRemaining <= 0) status = STATUS.DANGER;
    else if (kmRemaining <= OIL_KM_WARNING || daysRemaining <= OIL_DAYS_WARNING) status = STATUS.WARNING;

    const nextChangeKm = (lastServiceKm ?? 0) + OIL_KM_LIMIT;

    return { status, kmRemaining, daysRemaining, kmSince, daysElapsed, nextChangeKm };
}

/** Estado del cambio de grasa/aceite de caja: vence por km O por N cambios de aceite, lo que llegue primero. */
export function getGreaseStatus(currentKm, lastGreaseKm, changesSinceGrease) {
    const kmSince = Math.max(0, (currentKm ?? 0) - (lastGreaseKm ?? 0));
    const kmRemaining = GREASE_KM_LIMIT - kmSince;
    const changes = changesSinceGrease ?? 0;
    const changesRemaining = GREASE_CHANGES_LIMIT - changes;

    let status = STATUS.OK;
    if (kmRemaining <= 0 || changesRemaining <= 0) status = STATUS.DANGER;
    else if (kmRemaining <= GREASE_KM_WARNING || changesRemaining <= GREASE_CHANGES_WARNING) status = STATUS.WARNING;

    const nextChangeKm = (lastGreaseKm ?? 0) + GREASE_KM_LIMIT;

    return { status, kmRemaining, changesRemaining, changesSinceGrease: changes, nextChangeKm };
}

/** Estado de un documento con fecha de vencimiento (AFOCAT, revisión técnica, extintor). */
export function getDocStatus(expiryDate, warningDays = DOC_DAYS_WARNING) {
    if (!expiryDate) return { status: STATUS.OK, daysRemaining: null };
    const daysRemaining = daysUntil(expiryDate);

    let status = STATUS.OK;
    if (daysRemaining < 0) status = STATUS.DANGER;
    else if (daysRemaining <= warningDays) status = STATUS.WARNING;

    return { status, daysRemaining };
}

const worstOf = (...statuses) => {
    if (statuses.includes(STATUS.DANGER)) return STATUS.DANGER;
    if (statuses.includes(STATUS.WARNING)) return STATUS.WARNING;
    return STATUS.OK;
};

/**
 * Calcula el estado completo de un taxi a partir de sus datos.
 * Se usa tanto para las tarjetas individuales como para el dashboard de vencimientos.
 */
export function calculateStatus(taxi) {
    const oil = getOilStatus(taxi.currentKm, taxi.lastServiceKm, taxi.lastServiceDate);
    const grease = getGreaseStatus(taxi.currentKm, taxi.lastGreaseKm, taxi.changesSinceGrease);
    const afocat = getDocStatus(taxi.afocatDate);
    const review = getDocStatus(taxi.reviewDate);
    const extinguisher = getDocStatus(taxi.extinguisherDate);

    const maintStatus = worstOf(oil.status, grease.status);
    const docsStatus = worstOf(afocat.status, review.status, extinguisher.status);
    const generalStatus = worstOf(maintStatus, docsStatus);

    return { oil, grease, afocat, review, extinguisher, maintStatus, docsStatus, generalStatus };
}

/**
 * Construye la lista de "próximos vencimientos" de toda la flota, ordenada por
 * urgencia. Cada item referencia el taxi + qué está por vencer + con qué margen.
 */
export function buildUpcomingList(taxis) {
    const items = [];

    for (const taxi of taxis) {
        const s = calculateStatus(taxi);

        const pushIfRelevant = (kind, label, detail, status, sortValue) => {
            if (status === STATUS.OK) return;
            items.push({ taxiId: taxi.id, plate: taxi.plate, model: taxi.model, kind, label, detail, status, sortValue });
        };

        pushIfRelevant('oil', 'Cambio de Aceite', formatOilDetail(s.oil), s.oil.status, Math.min(s.oil.kmRemaining, s.oil.daysRemaining * 100));
        pushIfRelevant('grease', 'Grasa de Caja', formatGreaseDetail(s.grease), s.grease.status, Math.min(s.grease.kmRemaining, s.grease.changesRemaining * 5000));
        pushIfRelevant('afocat', 'AFOCAT', formatDocDetail(s.afocat), s.afocat.status, s.afocat.daysRemaining ?? 9999);
        pushIfRelevant('review', 'Revisión Técnica', formatDocDetail(s.review), s.review.status, s.review.daysRemaining ?? 9999);
        pushIfRelevant('extinguisher', 'Extintor', formatDocDetail(s.extinguisher), s.extinguisher.status, s.extinguisher.daysRemaining ?? 9999);
    }

    // Vencidos primero, luego por menor margen restante.
    return items.sort((a, b) => {
        if (a.status !== b.status) return a.status === STATUS.DANGER ? -1 : 1;
        return a.sortValue - b.sortValue;
    });
}

function formatOilDetail({ kmRemaining, daysRemaining }) {
    if (kmRemaining <= 0) return `Excedido por ${Math.abs(kmRemaining).toLocaleString()} km`;
    if (daysRemaining <= 0) return `Vencido hace ${Math.abs(daysRemaining)} día(s)`;
    return `Faltan ${kmRemaining.toLocaleString()} km o ${daysRemaining} día(s)`;
}

function formatGreaseDetail({ kmRemaining, changesRemaining }) {
    if (kmRemaining <= 0) return `Excedido por ${Math.abs(kmRemaining).toLocaleString()} km`;
    if (changesRemaining <= 0) return `Excedido en cambios de aceite`;
    return `Faltan ${kmRemaining.toLocaleString()} km o ${changesRemaining} cambio(s)`;
}

function formatDocDetail({ daysRemaining }) {
    if (daysRemaining === null) return 'Sin fecha registrada';
    if (daysRemaining < 0) return `Vencido hace ${Math.abs(daysRemaining)} día(s)`;
    if (daysRemaining === 0) return 'Vence hoy';
    return `Vence en ${daysRemaining} día(s)`;
}
