import { useState, useMemo, useEffect } from 'react';
import { Car, Plus, Search, X, LogOut, Settings, AlertTriangle, CheckCircle, Flame, Download } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from './utils/firebaseConfig';
import { calculateStatus, buildUpcomingList } from './utils/calculations';
import { exportFleetReport } from './utils/exportReport';
import { useTaxis } from './hooks/useTaxis';
import { useToast } from './hooks/useToast';

import LoginScreen from './components/auth/LoginScreen';
import ToastContainer from './components/common/Toast';
import TaxiCard from './components/vehicle/TaxiCard';
import AddVehicleModal from './components/vehicle/AddVehicleModal';
import MaintenanceModal from './components/vehicle/MaintenanceModal';
import DocumentsModal from './components/vehicle/DocumentsModal';
import HistoryModal from './components/vehicle/HistoryModal';
import EditHistoryModal from './components/vehicle/EditHistoryModal';
import StatsPanel from './components/dashboard/StatsPanel';
import UpcomingPanel from './components/dashboard/UpcomingPanel';

export default function App() {
    const { toasts, showError, showSuccess, dismiss } = useToast();
    const { user, taxis, loading, storageService } = useTaxis(showError);

    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Modales
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [maintTaxi, setMaintTaxi] = useState(null);
    const [docsTaxi, setDocsTaxi] = useState(null);
    const [historyTaxi, setHistoryTaxi] = useState(null);
    const [editingLog, setEditingLog] = useState(null);

    const [historyLogs, setHistoryLogs] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    // Suscripción al historial solo mientras el modal de historial está abierto.
    useEffect(() => {
        if (!historyTaxi || !storageService) {
            setHistoryLogs([]);
            return;
        }
        setHistoryLoading(true);
        const unsubscribe = storageService.getHistory(
            historyTaxi.id,
            (logs) => { setHistoryLogs(logs); setHistoryLoading(false); },
            (err) => { setHistoryLoading(false); showError('No se pudo cargar el historial.', err); }
        );
        return () => unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [historyTaxi, storageService]);

    // Status calculado una vez por taxi, reutilizado en stats + filtro + panel de vencimientos.
    const taxiStatuses = useMemo(() => taxis.map((t) => calculateStatus(t)), [taxis]);
    const upcomingItems = useMemo(() => buildUpcomingList(taxis), [taxis]);

    const filteredTaxis = useMemo(() => {
        return taxis.filter((taxi, i) => {
            const matchesSearch = taxi.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (taxi.model && taxi.model.toLowerCase().includes(searchTerm.toLowerCase()));
            if (!matchesSearch) return false;
            if (filterStatus === 'all') return true;

            const s = taxiStatuses[i];
            if (filterStatus === 'maintenance') return s.maintStatus !== 'ok';
            if (filterStatus === 'afocat') return s.afocat.status !== 'ok';
            if (filterStatus === 'review') return s.review.status !== 'ok';
            if (filterStatus === 'extinguisher') return s.extinguisher.status !== 'ok';
            return true;
        });
    }, [taxis, taxiStatuses, searchTerm, filterStatus]);

    // ---- Handlers (todos devuelven true/false para que el modal sepa si cerrar) ----
    const handleAddTaxi = async (taxiData) => {
        try {
            await storageService.addTaxi(taxiData);
            showSuccess(`Vehículo ${taxiData.plate} agregado.`);
            return true;
        } catch (err) {
            showError('No se pudo agregar el vehículo. Intenta de nuevo.', err);
            return false;
        }
    };

    const handleMaintenance = async (taxi, logData) => {
        try {
            await storageService.addHistory(taxi.id, logData);
            showSuccess(`Mantenimiento registrado para ${taxi.plate}.`);
            return true;
        } catch (err) {
            showError('No se pudo registrar el mantenimiento.', err);
            return false;
        }
    };

    const handleUpdateDocs = async (taxi, data) => {
        try {
            await storageService.updateTaxi(taxi.id, data);
            showSuccess('Documentos actualizados.');
            return true;
        } catch (err) {
            showError('No se pudieron actualizar los documentos.', err);
            return false;
        }
    };

    const handleUpdateHistoryLog = async (logId, data) => {
        if (!historyTaxi) return false;
        try {
            await storageService.updateHistory(historyTaxi.id, logId, data);
            showSuccess('Registro actualizado.');
            return true;
        } catch (err) {
            showError('No se pudo actualizar el registro.', err);
            return false;
        }
    };

    const handleDeleteHistoryLog = async (logId) => {
        if (!historyTaxi) return;
        if (!confirm('¿Eliminar este registro del historial?')) return;
        try {
            await storageService.deleteHistory(historyTaxi.id, logId);
            showSuccess('Registro eliminado.');
        } catch (err) {
            showError('No se pudo eliminar el registro.', err);
        }
    };

    const handleDeleteTaxi = async (id) => {
        if (!confirm('¿Seguro que deseas eliminar este vehículo? Esta acción no se puede deshacer.')) return;
        try {
            await storageService.deleteTaxi(id);
            showSuccess('Vehículo eliminado.');
        } catch (err) {
            showError('No se pudo eliminar el vehículo.', err);
        }
    };

    const handleLogout = async () => {
        if (!auth) return;
        try {
            await signOut(auth);
        } catch (err) {
            showError('No se pudo cerrar sesión.', err);
        }
    };

    const handleExport = () => {
        if (taxis.length === 0) {
            showError('No hay vehículos para exportar.');
            return;
        }
        try {
            exportFleetReport(taxis);
        } catch (err) {
            showError('No se pudo generar el reporte.', err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100">
                <div className="text-center">
                    <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-4">
                        <Car size={48} className="text-red-700 animate-pulse" />
                    </div>
                    <p className="text-slate-600 font-medium">Cargando Royal Car...</p>
                </div>
            </div>
        );
    }

    if (!user) return <LoginScreen auth={auth} />;

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900 font-sans pb-20">
            <ToastContainer toasts={toasts} onDismiss={dismiss} />

            <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-lg">
                <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-red-700 p-2 rounded-lg"><Car size={24} className="text-white" /></div>
                        <div>
                            <h1 className="font-bold text-lg leading-tight">Royal Car</h1>
                            <p className="text-xs text-slate-400">Gestión de Mantenimientos</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleExport} className="text-slate-300 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors" title="Exportar reporte">
                            <Download size={20} />
                        </button>
                        <button onClick={handleLogout} className="text-slate-300 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors" title="Cerrar Sesión">
                            <LogOut size={20} />
                        </button>
                        <button onClick={() => setIsAddOpen(true)} className="bg-red-700 hover:bg-red-600 text-white px-4 py-2 rounded-full font-medium flex items-center gap-2 shadow-lg transition-all">
                            <Plus size={18} /> <span className="hidden sm:inline">Nuevo Vehículo</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-4 py-6">
                <div className="mb-6 flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center w-full md:w-auto flex-1">
                        <Search className="text-slate-400 ml-3" size={20} />
                        <input
                            type="text"
                            placeholder="Buscar por placa o modelo..."
                            className="w-full px-4 py-2 outline-none text-slate-700 font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                            <button onClick={() => setSearchTerm('')} className="p-2 text-slate-400 hover:text-red-500"><X size={18} /></button>
                        )}
                    </div>
                    <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 px-2 md:px-0 no-scrollbar">
                        <FilterButton active={filterStatus === 'all'} onClick={() => setFilterStatus('all')} activeClass="bg-slate-800 text-white" idleClass="bg-slate-100 text-slate-600 hover:bg-slate-200">
                            Todos
                        </FilterButton>
                        <FilterButton active={filterStatus === 'maintenance'} onClick={() => setFilterStatus('maintenance')} activeClass="bg-red-600 text-white" idleClass="bg-red-50 text-red-700 hover:bg-red-100">
                            <Settings size={14} /> Mantenimiento
                        </FilterButton>
                        <FilterButton active={filterStatus === 'afocat'} onClick={() => setFilterStatus('afocat')} activeClass="bg-yellow-500 text-white" idleClass="bg-yellow-50 text-yellow-700 hover:bg-yellow-100">
                            <AlertTriangle size={14} /> AFOCAT
                        </FilterButton>
                        <FilterButton active={filterStatus === 'review'} onClick={() => setFilterStatus('review')} activeClass="bg-purple-600 text-white" idleClass="bg-purple-50 text-purple-700 hover:bg-purple-100">
                            <CheckCircle size={14} /> Rev. Técnica
                        </FilterButton>
                        <FilterButton active={filterStatus === 'extinguisher'} onClick={() => setFilterStatus('extinguisher')} activeClass="bg-orange-600 text-white" idleClass="bg-orange-50 text-orange-700 hover:bg-orange-100">
                            <Flame size={14} /> Extintor
                        </FilterButton>
                    </div>
                </div>

                <StatsPanel taxis={taxis} statuses={taxiStatuses} />
                <UpcomingPanel items={upcomingItems} />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTaxis.map((taxi) => (
                        <TaxiCard
                            key={taxi.id}
                            taxi={taxi}
                            onMaintenance={setMaintTaxi}
                            onDelete={handleDeleteTaxi}
                            onViewHistory={setHistoryTaxi}
                            onUpdateDocs={setDocsTaxi}
                        />
                    ))}
                </div>

                {taxis.length === 0 && (
                    <div className="text-center py-10 text-slate-400">
                        <Car size={64} className="mx-auto mb-4 opacity-20" />
                        <p className="font-medium">No hay vehículos registrados</p>
                        <p className="text-sm">Comienza agregando uno con el botón "Nuevo Vehículo"</p>
                    </div>
                )}

                {filteredTaxis.length === 0 && taxis.length > 0 && (
                    <div className="text-center py-10 text-slate-400">
                        <Search size={64} className="mx-auto mb-4 opacity-20" />
                        <p className="font-medium">No se encontraron vehículos</p>
                        <p className="text-sm">Intenta con otros términos de búsqueda o filtros</p>
                    </div>
                )}
            </div>

            <AddVehicleModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onSubmit={handleAddTaxi} />

            <MaintenanceModal isOpen={!!maintTaxi} taxi={maintTaxi} onClose={() => setMaintTaxi(null)} onSubmit={handleMaintenance} />

            <DocumentsModal isOpen={!!docsTaxi} taxi={docsTaxi} onClose={() => setDocsTaxi(null)} onSubmit={handleUpdateDocs} />

            <HistoryModal
                isOpen={!!historyTaxi}
                taxi={historyTaxi}
                logs={historyLogs}
                loading={historyLoading}
                onClose={() => setHistoryTaxi(null)}
                onEdit={setEditingLog}
                onDelete={handleDeleteHistoryLog}
            />

            <EditHistoryModal
                isOpen={!!editingLog}
                log={editingLog}
                onClose={() => setEditingLog(null)}
                onSubmit={handleUpdateHistoryLog}
            />
        </div>
    );
}

function FilterButton({ active, onClick, activeClass, idleClass, children }) {
    return (
        <button
            onClick={onClick}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1 ${active ? activeClass : idleClass}`}
        >
            {children}
        </button>
    );
}
