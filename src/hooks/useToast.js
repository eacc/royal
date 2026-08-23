import { useState, useCallback, useRef } from 'react';

let idCounter = 0;

export function useToast() {
    const [toasts, setToasts] = useState([]);
    const timers = useRef({});

    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        clearTimeout(timers.current[id]);
        delete timers.current[id];
    }, []);

    const showToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = ++idCounter;
        setToasts((prev) => [...prev, { id, message, type }]);
        timers.current[id] = setTimeout(() => dismiss(id), duration);
        return id;
    }, [dismiss]);

    const showError = useCallback((message, err) => {
        if (err) console.error(message, err);
        return showToast(message, 'error', 6000);
    }, [showToast]);

    const showSuccess = useCallback((message) => showToast(message, 'success'), [showToast]);

    return { toasts, showToast, showError, showSuccess, dismiss };
}
