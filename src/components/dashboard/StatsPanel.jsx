import { STATUS } from '../../utils/constants';

export default function StatsPanel({ taxis, statuses }) {
    const dangerCount = statuses.filter((s) => s.generalStatus === STATUS.DANGER).length;
    const warningCount = statuses.filter((s) => s.generalStatus === STATUS.WARNING).length;
    const okCount = taxis.length - dangerCount - warningCount;

    return (
        <div className="grid grid-cols-3 gap-3 mb-6">
            <Stat label="Total Flota" value={taxis.length} tone="text-slate-800" />
            <Stat label="Por Vencer" value={warningCount} tone="text-yellow-600" />
            <Stat label="Vencidos" value={dangerCount} tone="text-red-600" />
        </div>
    );
}

function Stat({ label, value, tone }) {
    return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <p className="text-slate-500 text-xs font-bold uppercase truncate">{label}</p>
            <p className={`text-2xl font-bold ${tone}`}>{value}</p>
        </div>
    );
}
