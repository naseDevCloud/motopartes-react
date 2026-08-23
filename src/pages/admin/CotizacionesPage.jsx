// pages/admin/CotizacionesPage.jsx

import React, { useState } from 'react';
import { FaSearch, FaRedo, FaEdit, FaChevronDown, FaChevronUp, FaTimes, FaBox, FaDollarSign, FaUser, FaPhone, FaIdCard } from 'react-icons/fa';
import AdminLayout from '../../components/admin/AdminLayout';
import EstadoBadge from '../../components/admin/EstadoBadge';
import DetalleSeccion from '../../components/admin/DetalleSeccion';
import TablaItems from '../../components/admin/TablaItems';
import { toast } from 'react-toastify';
import CambiarEstadoModal from '../../components/admin/CambiarEstadoModal';
import { FormatDate } from '../../hooks/FormatDate';
import { adminApi } from '../../services/adminApi';
import Spinner from '../../components/ui/Spinner';

const CotizacionesPage = () => {
    const [tipoBusqueda, setTipoBusqueda] = useState('cedula');
    const [valorBusqueda, setValorBusqueda] = useState('');
    const [resultados, setResultados] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [expandedId, setExpandedId] = useState(null);
    const [showEstadoModal, setShowEstadoModal] = useState(false);
    const [cotizacionParaModal, setCotizacionParaModal] = useState(null);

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

    // Ahora no necesitamos llamar a getCotizacionDetalle porque los items ya vienen en la búsqueda
    const toggleExpand = (cotizacion) => {
        if (expandedId === cotizacion.id) {
            setExpandedId(null);
        } else {
            setExpandedId(cotizacion.id);
        }
    };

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
            // Refrescar resultados
            buscarCotizaciones({ preventDefault: () => {} });
        } catch (err) {
            toast.alert('Error: ' + err.message);
        }
    };

    // Obtener la cotización expandida directamente de los resultados
    const cotizacionExpandida = resultados?.cotizaciones?.find(c => c.id === expandedId);

    const columnasItems = [
        { 
            header: 'Código', 
            accessor: 'codigo_producto',
            render: (value) => value ? (
                <span className="codigo_producto" >
                    {value}
                </span>
            ) : '—'
        },
        { 
            header: 'Producto', 
            accessor: 'producto',
            render: (value) => <span style={{ fontWeight: '500' }}>{value}</span>
        },
        { header: 'Cant.', accessor: 'cantidad', style: { textAlign: 'center' } },
        { 
            header: 'Precio', 
            accessor: 'precio_unitario', 
            render: (v) => `$${v}`,
            style: { textAlign: 'right' }
        },
        { 
            header: 'Subtotal', 
            accessor: 'subtotal', 
            render: (v) => <strong>${v}</strong>,
            style: { textAlign: 'right' }
        },
    ];

    return (
        <AdminLayout>
            <div className="dash-header">
                <h1>Búsqueda de Cotizaciones</h1>
            </div>

            {/* Formulario de búsqueda */}
            <div className="busqueda-cotizacion-card">
                <form onSubmit={buscarCotizaciones}>
                    <div className="tipo-busqueda-buttons">
                        {[
                            { id: 'referencia', label: 'Por Referencia', placeholder: 'Ej: COT-ABC12345' },
                            { id: 'cedula', label: 'Por Cédula', placeholder: 'Ej: V12345678' },
                            { id: 'telefono', label: 'Por Teléfono', placeholder: 'Ej: 04125536602' }
                        ].map(tipo => (
                            <button
                                key={tipo.id}
                                type="button"
                                className={`btn-tipo-busqueda ${tipoBusqueda === tipo.id ? 'active' : ''}`}
                                onClick={() => setTipoBusqueda(tipo.id)}
                            >
                                {tipo.label}
                            </button>
                        ))}
                    </div>
                    <div className="input-busqueda-row">
                        <input
                            type="text"
                            value={valorBusqueda}
                            onChange={(e) => setValorBusqueda(e.target.value)}
                            placeholder={
                                tipoBusqueda === 'referencia' ? 'Ej: COT-ABC12345' :
                                tipoBusqueda === 'cedula' ? 'Ej: V12345678' :
                                'Ej: 04125536602'
                            }
                            required
                        />
                        <button type="submit" disabled={loading}>
                            <FaSearch /> {loading ? 'Buscando...' : 'Buscar'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Loading */}
            {loading && <Spinner loading={loading} />}

            {/* Error */}
            {error && (
                <div className="error-container">
                    <p>{error}</p>
                </div>
            )}

            {/* Resultados */}
            {resultados && resultados.cotizaciones && (
                <div className="container-table">
                    <h2>Resultados ({resultados.total_cotizaciones})</h2>
                    <div className="content-table">
                        <table className="table-admin">
                            <thead>
                                <tr>
                                    <th>Referencia</th>
                                    <th>Cliente</th>
                                    <th>Cédula</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                    <th>Fecha</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {resultados.cotizaciones.map(cot => (
                                    <React.Fragment key={cot.id}>
                                        <tr 
                                            className={`row-item ${expandedId === cot.id ? 'expanded' : ''}`}
                                            onClick={() => toggleExpand(cot)}
                                        >
                                            <td><span className="ref-codigo">{cot.ref_mensaje}</span></td>
                                            <td>{cot.nombre_carrito}</td>
                                            <td>{cot.cedula_carrito}</td>
                                            <td><strong>{cot.total_formateado}</strong></td>
                                            <td><EstadoBadge estado={cot.estado_mensaje} display={cot.estado_display} /></td>
                                            <td>{FormatDate(cot.creado_el)}</td>
                                            <td onClick={(e) => e.stopPropagation()}>
                                                <div className="acciones-cell">
                                                    {cot.estado_mensaje !== 'enviado' && (
                                                        <button className="btn-accion btn-reenviar" onClick={() => reenviar(cot.id)} title="Reenviar">
                                                            <FaRedo />
                                                        </button>
                                                    )}
                                                    <button className="btn-accion btn-estado" onClick={() => handleCambiarEstado(cot)} title="Cambiar estado">
                                                        <FaEdit />
                                                    </button>
                                                    <button className="btn-accion btn-expand" title={expandedId === cot.id ? 'Colapsar' : 'Expandir'}>
                                                        {expandedId === cot.id ? <FaChevronUp /> : <FaChevronDown />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                        {/* Fila expandible con detalles */}
                                        {expandedId === cot.id && cotizacionExpandida && (
                                            <tr className="expanded-row">
                                                <td colSpan="7">
                                                    <div className="detalle-expandido">
                                                        <div className="detalle-header">
                                                            <h3>
                                                                <FaBox style={{ marginRight: '8px' }} />
                                                                Cotización {cotizacionExpandida.ref_mensaje}
                                                            </h3>
                                                            <button className="btn-cerrar" onClick={() => setExpandedId(null)}>
                                                                <FaTimes />
                                                            </button>
                                                        </div>

                                                        {/* Grid de información */}
                                                        <div className="detalle-grid">
                                                            {/* Sección Cliente */}
                                                            <DetalleSeccion 
                                                                title={<><FaUser /> Cliente</>}
                                                                fields={[
                                                                    { label: 'Nombre', value: cotizacionExpandida.nombre_carrito },
                                                                    { label: 'Cédula', value: cotizacionExpandida.cedula_carrito },
                                                                    { label: 'Teléfono', value: cotizacionExpandida.telefono_carrito },
                                                                ]} 
                                                            />
                                                            
                                                            {/* Sección Métodos */}
                                                            <DetalleSeccion 
                                                                title="Métodos"
                                                                fields={[
                                                                    { label: 'Pago', value: cotizacionExpandida.metodo_pago_display || cotizacionExpandida.metodo_pago },
                                                                    { label: 'Envío', value: cotizacionExpandida.metodo_envio_display || cotizacionExpandida.metodo_envio },
                                                                ]} 
                                                            />
                                                            
                                                            {/* Sección Totales */}
                                                            <DetalleSeccion 
                                                                title={<><FaDollarSign /> Totales</>}
                                                                fields={[
                                                                    { label: 'Total USD', value: `$${cotizacionExpandida.total_pagar}` },
                                                                    { label: 'Total Bs', value: `Bs. ${cotizacionExpandida.total_pagar_bs || '0'}` },
                                                                    { label: 'Tasa BCV', value: cotizacionExpandida.tasa_bcv || 'N/A' },
                                                                ]} 
                                                            />
                                                        </div>

                                                        {/* Estado e intentos */}
                                                        <div className="detalle-grid" style={{ marginTop: '0' }}>
                                                            <DetalleSeccion 
                                                                title="Estado"
                                                                fields={[
                                                                    { 
                                                                        label: 'Estado actual', 
                                                                        value: cotizacionExpandida.estado_mensaje,
                                                                        render: (v) => <EstadoBadge estado={v} display={cotizacionExpandida.estado_display} />
                                                                    },
                                                                    { label: 'Enviado a n8n', value: cotizacionExpandida.enviado_n8n ? '✅ Sí' : '❌ No' },
                                                                    { label: 'Intentos', value: cotizacionExpandida.intentos_envio || 0 },
                                                                ]} 
                                                            />
                                                            <DetalleSeccion 
                                                                title="Fechas"
                                                                fields={[
                                                                    { label: 'Creación', value: FormatDate(cotizacionExpandida.creado_el) },
                                                                    ...(cotizacionExpandida.fecha_envio_n8n 
                                                                        ? [{ label: 'Envío', value: FormatDate(cotizacionExpandida.fecha_envio_n8n) }] 
                                                                        : []
                                                                    ),
                                                                    ...(cotizacionExpandida.fecha_ultimo_intento 
                                                                        ? [{ label: 'Último intento', value: FormatDate(cotizacionExpandida.fecha_ultimo_intento) }] 
                                                                        : []
                                                                    ),
                                                                ]} 
                                                            />
                                                        </div>

                                                        {/* Items del carrito */}
                                                        {cotizacionExpandida.items && cotizacionExpandida.items.length > 0 && (
                                                            <div className="detalle-items">
                                                                <h4>
                                                                    <FaBox style={{ marginRight: '8px' }} />
                                                                    Productos Solicitados ({cotizacionExpandida.items.length})
                                                                </h4>
                                                                <TablaItems 
                                                                    items={cotizacionExpandida.items} 
                                                                    columns={columnasItems}
                                                                    emptyMessage="No hay productos registrados"
                                                                />
                                                                
                                                                {/* Resumen de items */}
                                                                <div className="items-resumen" style={{ marginTop: '1em', textAlign: 'right' }}>
                                                                    <p>
                                                                        <strong>Total productos:</strong> {' '}
                                                                        {cotizacionExpandida.items.reduce((sum, item) => sum + item.cantidad, 0)} unidades
                                                                    </p>
                                                                    <p>
                                                                        <strong>Total USD:</strong> {' '}
                                                                        ${cotizacionExpandida.items.reduce((sum, item) => sum + parseFloat(item.subtotal), 0).toFixed(2)}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Error */}
                                                        {cotizacionExpandida.ultimo_error && (
                                                            <div className="error-box">
                                                                <strong>⚠️ Último Error:</strong>
                                                                <p>{cotizacionExpandida.ultimo_error}</p>
                                                                {cotizacionExpandida.fecha_ultimo_intento && (
                                                                    <small>{FormatDate(cotizacionExpandida.fecha_ultimo_intento)}</small>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Acciones */}
                                                        <div className="detalle-acciones">
                                                            {cotizacionExpandida.estado_mensaje !== 'enviado' && (
                                                                <button 
                                                                    className="btn-reenviar-detalle"
                                                                    onClick={() => reenviar(cotizacionExpandida.id)}
                                                                >
                                                                    <FaRedo /> Reenviar Cotización
                                                                </button>
                                                            )}
                                                            <button 
                                                                className="btn-cambiar-estado"
                                                                onClick={() => handleCambiarEstado(cotizacionExpandida)}
                                                            >
                                                                <FaEdit /> Cambiar Estado
                                                            </button>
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

            {/* Mensaje cuando no hay resultados */}
            {resultados && !resultados.encontrado && (
                <div className="no-resultados">
                    <p>{resultados.message || 'No se encontraron resultados'}</p>
                </div>
            )}

            {/* Modal de cambio de estado */}
            <CambiarEstadoModal
                isOpen={showEstadoModal}
                onClose={() => setShowEstadoModal(false)}
                onSave={handleGuardarEstado}
                data={cotizacionParaModal}
            />
        </AdminLayout>
    );
};

export default CotizacionesPage;