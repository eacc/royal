import { STATUS_COLORS, STATUS_LABEL } from '../../utils/constants';

export default function StatusBadge({ status, children }) {
    const c = STATUS_COLORS[status] || STATUS_COLORS.ok;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold ${c.bg} ${c.text} border ${c.border}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
            {children || STATUS_LABEL[status]}
        </span>
    );
}
