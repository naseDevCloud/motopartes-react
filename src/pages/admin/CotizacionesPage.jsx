// src/pages/admin/CotizacionesPage.jsx

import React, { useState } from 'react';
import {
    FaSearch, FaRedo, FaEdit, FaChevronDown, FaChevronUp, FaTimes,
    FaBox, FaDollarSign, FaUser, FaFileInvoice, FaCopy,
    FaFilePdf, FaSpinner
} from 'react-icons/fa';
import AdminLayout from '../../components/admin/AdminLayout';
import EstadoBadge from '../../components/admin/EstadoBadge';
import DetalleSeccion from '../../components/admin/DetalleSeccion';
import TablaItems from '../../components/admin/TablaItems';
import CotizacionManualForm from '../../components/admin/CotizacionManualForm';
import { toast } from 'react-toastify';
import CambiarEstadoModal from '../../components/admin/CambiarEstadoModal';
import { FormatDate } from '../../hooks/FormatDate';
import { adminApi } from '../../services/adminApi';
import Spinner from '../../components/ui/Spinner';
import generarMensajeCotizacion from '../../utils/generateCotizacionMenssage';
import { descargarBlob } from '../../utils/descargarBlob';
import '../../styles/admin/cotizaciones.css';

const CotizacionesPage = () => {
    const [activeTab, setActiveTab] = useState('buscar');

    // ESTADOS DE BÚSQUEDA
    const [tipoBusqueda, setTipoBusqueda] = useState('cedula');
    const [valorBusqueda, setValorBusqueda] = useState('');
    const [resultados, setResultados] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [expandedId, setExpandedId] = useState(null);
    const [showEstadoModal, setShowEstadoModal] = useState(false);
    const [cotizacionParaModal, setCotizacionParaModal] = useState(null);
    const [descargandoPDFId, setDescargandoPDFId] = useState(null);

    // --- LÓGICA DE BÚSQUEDA ---
    const buscarCotizaciones = async (e) => {
        e.preventDefault();
        if (!valorBusqueda.trim()) return;

        setLoading(true);
        setError(null);
        setResultados(null);
        setExpandedId(null);

        try {
            const params = {};
            params[tipoBusqueda] = valorBusqueda.trim();
            const data = await adminApi.buscarCotizacionesAdmin(params);
            setResultados(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleExpand = (id) => setExpandedId(expandedId === id ? null : id);

    const reenviar = async (id) => {
        if (!confirm('¿Reenviar esta cotización?')) return;
        try {
            await adminApi.reenviarCotizacion(id);
            toast.success('Cotización reenviada');
        } catch (err) {
            toast.error('Error: ' + err.message);
        }
    };

    const handleCambiarEstado = (cotizacion) => {
        setCotizacionParaModal(cotizacion);
        setShowEstadoModal(true);
    };

    const handleGuardarEstado = async (id, nuevoEstado) => {
        try {
            await adminApi.cambiarEstadoCotizacion(id, nuevoEstado);
            setShowEstadoModal(false);
            buscarCotizaciones({ preventDefault: () => {} });
        } catch (err) {
            toast.error('Error: ' + err.message);
        }
    };

    const copiarDesdeBusqueda = (cot) => {
        const mensaje = generarMensajeCotizacion(cot);
        navigator.clipboard.writeText(mensaje)
            .then(() => toast.success('📋 Mensaje copiado al portapapeles'))
            .catch(() => toast.error('No se pudo copiar'));
    };

    const descargarReciboPDF = async (cotizacion) => {
        if (!cotizacion?.id || descargandoPDFId) return;

        setDescargandoPDFId(cotizacion.id);
        try {
            const { blob, filename } = await adminApi.descargarCotizacionPDF(cotizacion.id);
            descargarBlob(blob, filename);
            toast.success(`📄 Recibo ${cotizacion.ref_mensaje} descargado`, {
                autoClose: 3000,
            });
        } catch (error) {
            toast.error(error.message || 'No se pudo descargar el recibo PDF');
        } finally {
            setDescargandoPDFId(null);
        }
    };

    const columnasItems = [
        { header: 'Código', accessor: 'codigo_producto', render: (v) => v ? <span className="codigo_producto">{v}</span> : '—' },
        { header: 'Producto', accessor: 'producto', render: (v) => <span style={{ fontWeight: '500' }}>{v}</span> },
        { header: 'Variante', accessor: 'variante_elegida', render: (v) => v ? <span style={{ color: '#ff4949', fontWeight: 'bold' }}>{v}</span> : '—' },
        { header: 'Cant.', accessor: 'cantidad', style: { textAlign: 'center' } },
        { header: 'Precio', accessor: 'precio_unitario', render: (v) => `$${v}`, style: { textAlign: 'right' } },
        { header: 'Subtotal', accessor: 'subtotal', render: (v) => <strong>${v}</strong>, style: { textAlign: 'right' } },
    ];

    const cotizacionExpandida = resultados?.cotizaciones?.find(c => c.id === expandedId);

    return (
        <AdminLayout>
            <div className="dash-header">
                <h1>Gestión de Cotizaciones</h1>
            </div>

            <div className="tabs-container">
                <button className={`tab-btn ${activeTab === 'buscar' ? 'active' : ''}`} onClick={() => setActiveTab('buscar')}>
                    <FaSearch /> Buscar Cotizaciones
                </button>
                <button className={`tab-btn ${activeTab === 'crear' ? 'active' : ''}`} onClick={() => setActiveTab('crear')}>
                    <FaFileInvoice /> Crear Cotización Manual
                </button>
            </div>

            {activeTab === 'buscar' && (
                <div className="tab-content">
                    <div className="busqueda-cotizacion-card">
                        <form onSubmit={buscarCotizaciones}>
                            <div className="tipo-busqueda-buttons">
                                {[{ id: 'referencia', label: 'Por Referencia' }, { id: 'cedula', label: 'Por Cédula' }, { id: 'telefono', label: 'Por Teléfono' }].map(tipo => (
                                    <button key={tipo.id} type="button" className={`btn-tipo-busqueda ${tipoBusqueda === tipo.id ? 'active' : ''}`} onClick={() => setTipoBusqueda(tipo.id)}>
                                        {tipo.label}
                                    </button>
                                ))}
                            </div>
                            <div className="input-busqueda-row">
                                <input type="text" value={valorBusqueda} onChange={(e) => setValorBusqueda(e.target.value)} placeholder="Ej: V12345678" required />
                                <button type="submit" disabled={loading}><FaSearch /> {loading ? '...' : 'Buscar'}</button>
                            </div>
                        </form>
                    </div>

                    {loading && <Spinner loading={loading} />}
                    {error && <div className="error-container"><p>{error}</p></div>}

                    {resultados && resultados.cotizaciones && (
                        <div className="container-table">
                            <h2>Resultados ({resultados.total_cotizaciones})</h2>
                            <div className="content-table">
                                <table className="table-admin">
                                    <thead>
                                        <tr><th>Referencia</th><th>Cliente</th><th>Cédula</th><th>Total</th><th>Estado</th><th>Fecha</th><th>Acciones</th></tr>
                                    </thead>
                                    <tbody>
                                        {resultados.cotizaciones.map(cot => (
                                            <React.Fragment key={cot.id}>
                                                <tr className={`row-item ${expandedId === cot.id ? 'expanded' : ''}`} onClick={() => toggleExpand(cot.id)}>
                                                    <td><span className="ref-codigo">{cot.ref_mensaje}</span></td>
                                                    <td>{cot.nombre_carrito}</td>
                                                    <td>{cot.cedula_carrito}</td>
                                                    <td><strong>{cot.total_formateado}</strong></td>
                                                    <td><EstadoBadge estado={cot.estado_mensaje} display={cot.estado_display} /></td>
                                                    <td>{FormatDate(cot.creado_el)}</td>
                                                    <td onClick={(e) => e.stopPropagation()}>
                                                        <div className="acciones-cell">
                                                            <button className="btn-accion btn-copiar" onClick={() => copiarDesdeBusqueda(cot)} title="Copiar"><FaCopy /></button>
                                                            {cot.estado_mensaje !== 'enviado' && <button className="btn-accion btn-reenviar" onClick={() => reenviar(cot.id)} title="Reenviar"><FaRedo /></button>}
                                                            <button className="btn-accion btn-estado" onClick={() => handleCambiarEstado(cot)} title="Cambiar estado"><FaEdit /></button>
                                                            <button className="btn-accion btn-expand">{expandedId === cot.id ? <FaChevronUp /> : <FaChevronDown />}</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                                {expandedId === cot.id && cotizacionExpandida && (
                                                    <tr className="expanded-row">
                                                        <td colSpan="7">
                                                            <div className="detalle-expandido">
                                                                <div className="detalle-header">
                                                                    <h3><FaBox /> Cotización {cotizacionExpandida.ref_mensaje}</h3>
                                                                    <div className="detalle-actions">
                                                                        <button className="btn-copiar-mensaje" onClick={() => copiarDesdeBusqueda(cotizacionExpandida)}><FaCopy /> Copiar Mensaje</button>
                                                                        <button
                                                                            className="btn-descargar-pdf"
                                                                            onClick={() => descargarReciboPDF(cotizacionExpandida)}
                                                                            disabled={Boolean(descargandoPDFId)}
                                                                            title="Generar y descargar el recibo en PDF"
                                                                        >
                                                                            {descargandoPDFId === cotizacionExpandida.id
                                                                                ? <FaSpinner className="fa-spin" />
                                                                                : <FaFilePdf />}
                                                                            {descargandoPDFId === cotizacionExpandida.id
                                                                                ? 'Generando...'
                                                                                : 'Descargar Recibo PDF'}
                                                                        </button>
                                                                        <button className="btn-cerrar" onClick={() => setExpandedId(null)}><FaTimes /></button>
                                                                    </div>
                                                                </div>
                                                                <div className="detalle-grid">
                                                                    <DetalleSeccion title={<><FaUser /> Cliente</>} fields={[{ label: 'Nombre', value: cotizacionExpandida.nombre_carrito }, { label: 'Cédula', value: cotizacionExpandida.cedula_carrito }, { label: 'Teléfono', value: cotizacionExpandida.telefono_carrito }]} />
                                                                    <DetalleSeccion title={<><FaDollarSign /> Totales</>} fields={[{ label: 'Total USD', value: `$${cotizacionExpandida.total_pagar}` }, { label: 'Total Bs', value: `Bs. ${cotizacionExpandida.total_pagar_bs || '0'}` }]} />
                                                                </div>
                                                                {cotizacionExpandida.items && cotizacionExpandida.items.length > 0 && (
                                                                    <div className="detalle-items">
                                                                        <h4>Productos</h4>
                                                                        <TablaItems items={cotizacionExpandida.items} columns={columnasItems} emptyMessage="Sin productos" />
                                                                    </div>
                                                                )}
                                                                <div className="detalle-acciones">
                                                                    {cotizacionExpandida.estado_mensaje !== 'enviado' && <button className="btn-reenviar-detalle" onClick={() => reenviar(cotizacionExpandida.id)}><FaRedo /> Reenviar</button>}
                                                                    <button className="btn-cambiar-estado" onClick={() => handleCambiarEstado(cotizacionExpandida)}><FaEdit /> Cambiar Estado</button>
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'crear' && (
                <div className="tab-content">
                    <CotizacionManualForm />
                </div>
            )}

            <CambiarEstadoModal isOpen={showEstadoModal} onClose={() => setShowEstadoModal(false)} onSave={handleGuardarEstado} data={cotizacionParaModal} />
        </AdminLayout>
    );
};

export default CotizacionesPage;
