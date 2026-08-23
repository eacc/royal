import {
    collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot,
    query, orderBy, getDocs, writeBatch, getDoc,
} from 'firebase/firestore';
import { FILTERS } from '../utils/constants';

const LOCAL_KEY = 'royal_car_taxis_v2';

function readLocal() {
    try {
        return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
    } catch {
        return [];
    }
}

function writeLocal(taxis) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(taxis));
}

/**
 * Capa de acceso a datos. Si `db` es null (Firebase no configurado), todo
 * se guarda en localStorage bajo el mismo usuario 'local-user', para poder
 * desarrollar/probar la UI sin credenciales reales.
 */
export default class StorageService {
    constructor(db, user) {
        this.db = db;
        this.user = user;
        this.isLocal = !db;
    }

    // ---- Colecciones ----
    taxisCollection() {
        return collection(this.db, 'users', this.user.uid, 'taxis');
    }
    taxiDoc(taxiId) {
        return doc(this.db, 'users', this.user.uid, 'taxis', taxiId);
    }
    historyCollection(taxiId) {
        return collection(this.db, 'users', this.user.uid, 'taxis', taxiId, 'history');
    }
    historyDoc(taxiId, logId) {
        return doc(this.db, 'users', this.user.uid, 'taxis', taxiId, 'history', logId);
    }

    // ---- Taxis ----
    getTaxis(callback, onError) {
        if (this.isLocal) {
            callback(readLocal());
            return () => { };
        }
        const q = query(this.taxisCollection(), orderBy('plate'));
        return onSnapshot(
            q,
            (snapshot) => callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
            (err) => onError?.(err)
        );
    }

    async addTaxi(taxi) {
        if (this.isLocal) {
            const taxis = readLocal();
            const newTaxi = { ...taxi, id: crypto.randomUUID() };
            writeLocal([...taxis, newTaxi]);
            return newTaxi.id;
        }
        const ref = await addDoc(this.taxisCollection(), taxi);
        return ref.id;
    }

    async updateTaxi(id, data) {
        if (this.isLocal) {
            const taxis = readLocal().map((t) => (t.id === id ? { ...t, ...data } : t));
            writeLocal(taxis);
            return;
        }
        await updateDoc(this.taxiDoc(id), data);
    }

    async deleteTaxi(id) {
        if (this.isLocal) {
            writeLocal(readLocal().filter((t) => t.id !== id));
            return;
        }
        // Borra también el historial (subcolección) para no dejar datos huérfanos.
        const historySnap = await getDocs(this.historyCollection(id));
        const batch = writeBatch(this.db);
        historySnap.docs.forEach((d) => batch.delete(d.ref));
        batch.delete(this.taxiDoc(id));
        await batch.commit();
    }

    // ---- Historial ----
    getHistory(taxiId, callback, onError) {
        if (this.isLocal) {
            const taxi = readLocal().find((t) => t.id === taxiId);
            callback((taxi?.history || []).slice().sort((a, b) => new Date(b.date) - new Date(a.date)));
            return () => { };
        }
        const q = query(this.historyCollection(taxiId), orderBy('date', 'desc'));
        return onSnapshot(
            q,
            (snapshot) => callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
            (err) => onError?.(err)
        );
    }

    async addHistory(taxiId, log) {
        if (this.isLocal) {
            const taxis = readLocal();
            const idx = taxis.findIndex((t) => t.id === taxiId);
            if (idx === -1) return;
            const newLog = { ...log, id: crypto.randomUUID() };
            taxis[idx].history = [...(taxis[idx].history || []), newLog];
            writeLocal(taxis);
            await this._recomputeDerivedFields(taxiId);
            return;
        }
        await addDoc(this.historyCollection(taxiId), log);
        await this._recomputeDerivedFields(taxiId);
    }

    async updateHistory(taxiId, logId, log) {
        if (this.isLocal) {
            const taxis = readLocal();
            const idx = taxis.findIndex((t) => t.id === taxiId);
            if (idx === -1) return;
            taxis[idx].history = (taxis[idx].history || []).map((l) => (l.id === logId ? { ...l, ...log } : l));
            writeLocal(taxis);
            await this._recomputeDerivedFields(taxiId);
            return;
        }
        const { id, ...data } = log;
        await updateDoc(this.historyDoc(taxiId, logId), data);
        await this._recomputeDerivedFields(taxiId);
    }

    async deleteHistory(taxiId, logId) {
        if (this.isLocal) {
            const taxis = readLocal();
            const idx = taxis.findIndex((t) => t.id === taxiId);
            if (idx === -1) return;
            taxis[idx].history = (taxis[idx].history || []).filter((l) => l.id !== logId);
            writeLocal(taxis);
            await this._recomputeDerivedFields(taxiId);
            return;
        }
        await deleteDoc(this.historyDoc(taxiId, logId));
        await this._recomputeDerivedFields(taxiId);
    }

    /**
     * BUGFIX (vs. la versión original): `changesSinceGrease`, `serviceCount`,
     * `lastServiceKm/Date` y `lastGreaseKm/Date` ya no son contadores sueltos
     * que se desincronizan al editar/borrar historial. Se recalculan siempre
     * desde la fuente de verdad (el historial completo) después de cualquier
     * cambio. Así, borrar un registro de cambio de grasa "revive" el contador
     * correctamente en vez de dejarlo desfasado.
     */
    async _recomputeDerivedFields(taxiId) {
        let logs;
        let taxi;

        if (this.isLocal) {
            const taxis = readLocal();
            taxi = taxis.find((t) => t.id === taxiId);
            if (!taxi) return;
            logs = (taxi.history || []).slice().sort((a, b) => new Date(a.date) - new Date(b.date));
        } else {
            const taxiSnap = await getDoc(this.taxiDoc(taxiId));
            if (!taxiSnap.exists()) return;
            taxi = { id: taxiSnap.id, ...taxiSnap.data() };
            const historySnap = await getDocs(query(this.historyCollection(taxiId), orderBy('date', 'asc')));
            logs = historySnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        }

        let lastGrease = null;
        let changesSinceGrease = 0;
        let lastMaintenance = null;

        for (const log of logs) {
            const isGrease = log.filtersChanged?.includes(FILTERS.GREASE);
            if (isGrease) {
                lastGrease = log;
                changesSinceGrease = 0;
            } else {
                changesSinceGrease += 1;
            }
            lastMaintenance = log;
        }

        const update = {
            serviceCount: logs.length,
            changesSinceGrease,
        };

        // Si no queda ningún registro de mantenimiento, se conservan los valores
        // originales de creación del vehículo (no hay forma segura de "adivinarlos").
        if (lastMaintenance) {
            update.lastServiceKm = lastMaintenance.km;
            update.lastServiceDate = lastMaintenance.date;
            update.currentKm = lastMaintenance.km;
        }
        if (lastGrease) {
            update.lastGreaseKm = lastGrease.km;
            update.lastGreaseDate = lastGrease.date;
        }

        await this.updateTaxi(taxiId, update);
    }
}
