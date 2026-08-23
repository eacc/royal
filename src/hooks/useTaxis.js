import { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../utils/firebaseConfig';
import StorageService from '../services/storageService';

/**
 * Centraliza: estado de autenticación, suscripción en tiempo real a los
 * taxis del usuario, y una instancia memoizada de StorageService.
 * Antes esto vivía disperso en 2 useEffect + `new StorageService(...)` en
 * cada render dentro de App.jsx.
 */
export function useTaxis(onError) {
    const [user, setUser] = useState(null);
    const [authResolved, setAuthResolved] = useState(false);
    const [taxis, setTaxis] = useState([]);
    const [loadingTaxis, setLoadingTaxis] = useState(true);

    // --- Auth ---
    useEffect(() => {
        if (!auth) {
            // Modo local sin Firebase configurado.
            setUser({ uid: 'local-user' });
            setAuthResolved(true);
            return;
        }

        let settled = false;
        const timeoutId = setTimeout(() => {
            if (!settled) setAuthResolved(true);
        }, 5000);

        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            settled = true;
            clearTimeout(timeoutId);
            setUser(currentUser);
            setAuthResolved(true);
        });

        return () => {
            clearTimeout(timeoutId);
            unsubscribe();
        };
    }, []);

    const storageService = useMemo(() => {
        if (!user) return null;
        return new StorageService(db, user);
    }, [user]);

    // --- Suscripción a taxis ---
    useEffect(() => {
        if (!storageService) {
            setLoadingTaxis(false);
            return;
        }
        setLoadingTaxis(true);
        const unsubscribe = storageService.getTaxis(
            (data) => {
                setTaxis(data);
                setLoadingTaxis(false);
            },
            (err) => {
                setLoadingTaxis(false);
                onError?.('No se pudo cargar la flota. Revisa tu conexión.', err);
            }
        );
        return () => unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storageService]);

    return {
        user,
        authResolved,
        taxis,
        loading: !authResolved || loadingTaxis,
        storageService,
    };
}
