import { CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

const STYLES = {
    success: { bg: 'bg-green-600', icon: CheckCircle },
    error: { bg: 'bg-red-600', icon: AlertTriangle },
    info: { bg: 'bg-slate-800', icon: Info },
};

export default function ToastContainer({ toasts, onDismiss }) {
    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
            {toasts.map((toast) => {
                const { bg, icon: Icon } = STYLES[toast.type] || STYLES.info;
                return (
                    <div
                        key={toast.id}
                        className={`${bg} text-white rounded-lg shadow-lg px-4 py-3 flex items-start gap-3 animate-toast-in`}
                        role="alert"
                    >
                        <Icon size={18} className="mt-0.5 shrink-0" />
                        <p className="text-sm font-medium flex-1">{toast.message}</p>
                        <button onClick={() => onDismiss(toast.id)} className="text-white/70 hover:text-white shrink-0">
                            <X size={16} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
