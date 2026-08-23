// components/admin/AdminDashboard.jsx
import React, { useState, useMemo } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAdminDashboard } from '../../hooks/useAdminDashboard';
import { useCotizaciones} from '../../hooks/useCotizaciones';
import StatsGrid from '../../components/admin/StatsGrid';
import { toast } from 'react-toastify';
import SearchFilters from '../../components/admin/SearchFilters';
import CotizacionesTable from '../../components/admin/CotizacionesTable';
import CambiarEstadoModal from '../../components/admin/CambiarEstadoModal';
import Spinner from '../../components/ui/Spinner';
import { FaBars } from "react-icons/fa";

const AdminDashboard = () => {
    // Estado de filtros
    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('todos');
    
    // Estado del modal
    const [showEstadoModal, setShowEstadoModal] = useState(false);
    const [cotizacionParaModal, setCotizacionParaModal] = useState(null);

    // Hooks personalizados
    const { stats, cotizaciones, loading, error, recargar } = useAdminDashboard();
    const {
        selectedCotizacion,
        expandedId,
        verDetalle,
        reenviar,
        cambiarEstado,
        cerrarDetalle,
    } = useCotizaciones(recargar);

    // Filtrar cotizaciones
    const cotizacionesFiltradas = useMemo(() => {
        return cotizaciones.filter((cot) => {
            const matchEstado = filtroEstado === 'todos' || cot.estado_mensaje === filtroEstado;
            const matchBusqueda = !busqueda ||
                cot.ref_mensaje?.toLowerCase().includes(busqueda.toLowerCase()) ||
                cot.nombre_carrito?.toLowerCase().includes(busqueda.toLowerCase()) ||
                cot.cedula_carrito?.toLowerCase().includes(busqueda.toLowerCase());
            return matchEstado && matchBusqueda;
        });
    }, [cotizaciones, filtroEstado, busqueda]);

    const handleCambiarEstadoClick = (cotizacion) => {
        setCotizacionParaModal(cotizacion);
        setShowEstadoModal(true);
    };

    const handleGuardarEstado = async (id, nuevoEstado) => {
        const exito = await cambiarEstado(id, nuevoEstado);
        if (exito) {
            setShowEstadoModal(false);
            setCotizacionParaModal(null);
        }
    };

    if (loading) return <Spinner loading={loading} />;

    return (
        <AdminLayout>
            <div className="dash-header">
                <h1>Panel de Administración</h1>
            </div>

            {/* Error */}
            {error && (
                <div className="error-container">
                    <h2>Error de conexión</h2>
                    <p>{error}</p>
                    <button onClick={recargar} className="btn-reintentar">Reintentar</button>
                </div>
            )}

            {/* Estadísticas */}
            {stats && <StatsGrid stats={stats} />}

            {/* Filtros */}
            <SearchFilters
                busqueda={busqueda}
                onBusquedaChange={setBusqueda}
                filtroEstado={filtroEstado}
                onFiltroChange={setFiltroEstado}
            />

            {/* Tabla */}
            <div className="container-table">
                <h2>Cotizaciones ({cotizacionesFiltradas.length})</h2>
                <CotizacionesTable
                    cotizaciones={cotizacionesFiltradas}
                    expandedId={expandedId}
                    selectedCotizacion={selectedCotizacion}
                    onExpand={verDetalle}
                    onReenviar={reenviar}
                    onCambiarEstado={handleCambiarEstadoClick}
                    onCloseDetalle={cerrarDetalle}
                />
            </div>

            {/* Modal */}
            <CambiarEstadoModal
                isOpen={showEstadoModal}
                onClose={() => {
                    setShowEstadoModal(false);
                    setCotizacionParaModal(null);
                }}
                onSave={handleGuardarEstado}
                data={cotizacionParaModal}
            />
        </AdminLayout>
    );
};

export default AdminDashboard;