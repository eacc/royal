// ---- Reglas de negocio de la flota ----
// Cambio de aceite: lo que ocurra primero entre km y tiempo.
export const OIL_KM_LIMIT = 5000;
export const OIL_DAYS_LIMIT = 45; // ~1.5 meses

// Cambio de aceite/grasa de caja: lo que ocurra primero entre km y N cambios de aceite.
export const GREASE_KM_LIMIT = 50000;
export const GREASE_CHANGES_LIMIT = 10;

// Umbrales de "advertencia" (aún no vencido, pero hay que programar taller pronto).
export const OIL_KM_WARNING = 500;      // avisa cuando falten <= 500 km
export const OIL_DAYS_WARNING = 5;      // o <= 5 días
export const GREASE_KM_WARNING = 3000;  // avisa cuando falten <= 3000 km
export const GREASE_CHANGES_WARNING = 1; // o quede <= 1 cambio para el límite
export const DOC_DAYS_WARNING = 15;     // documentos: avisa 15 días antes de vencer

export const FILTERS = {
    OIL: 'Filtro de Aceite',
    AIR: 'Filtro de Aire',
    FUEL: 'Filtro de Combustible',
    GREASE: 'Grasa de Caja',
};

export const STATUS = {
    OK: 'ok',
    WARNING: 'warning',
    DANGER: 'danger',
};

export const STATUS_LABEL = {
    ok: 'Al día',
    warning: 'Por vencer',
    danger: 'Vencido',
};

// Colores centralizados para no repetir clases de Tailwind por todo el código.
export const STATUS_COLORS = {
    ok: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
    warning: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-500' },
    danger: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
};
