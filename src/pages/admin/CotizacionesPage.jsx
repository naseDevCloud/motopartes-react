// src/pages/admin/CotizacionesPage.jsx

import React, { useState, useEffect } from 'react';
import { 
    FaSearch, FaRedo, FaEdit, FaChevronDown, FaChevronUp, FaTimes, 
    FaBox, FaDollarSign, FaUser, FaPlus, FaTrash, FaFileInvoice, FaCopy,
    FaFilePdf, FaSpinner
} from 'react-icons/fa';
import AdminLayout from '../../components/admin/AdminLayout';
import EstadoBadge from '../../components/admin/EstadoBadge';
import DetalleSeccion from '../../components/admin/DetalleSeccion';
import TablaItems from '../../components/admin/TablaItems';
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

    // ESTADOS DE CREACIÓN MANUAL
    const [productosDisponibles, setProductosDisponibles] = useState([]);
    const [formData, setFormData] = useState({
        nombre_carrito: '', telefono_carrito: '', cedula_carrito: '',
        metodo_pago: 'efectivo', metodo_envio: 'delivery',
        total_pagar_bs: 0, tasa_bcv: 0
    });
    const [items, setItems] = useState([{ producto_id: '', cantidad: 1, tipo_precio_elegido: 'normal' }]);
    const [creando, setCreando] = useState(false);
    const [cotizacionCreada, setCotizacionCreada] = useState(null); // Guarda la última creada

    useEffect(() => {
        if (activeTab === 'crear' && productosDisponibles.length === 0) {
            adminApi.getListaProductosAdmin()
                .then(data => setProductosDisponibles(data))
                .catch(err => toast.error("Error al cargar productos"));
        }
    }, [activeTab]);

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

    // --- LÓGICA DE CREACIÓN MANUAL ---
    const handleChangeForm = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleItemChange = (index, field, value) => {
        const nuevosItems = [...items];
        nuevosItems[index][field] = value;
        setItems(nuevosItems);
    };

    const agregarItem = () => setItems([...items, { producto_id: '', cantidad: 1, tipo_precio_elegido: 'normal' }]);
    const eliminarItem = (index) => { if (items.length > 1) setItems(items.filter((_, i) => i !== index)); };

    const handleCrearCotizacion = async (e, enviarN8n = true) => {
        if (e) e.preventDefault();
        setCreando(true);

        try {
            // Validar que todos los items tengan producto
            if (items.some(i => !i.producto_id)) {
                toast.error("Selecciona un producto en todas las filas");
                setCreando(false);
                return;
            }

            // Enviamos el flag enviar_n8n al backend
            const data = await adminApi.crearCotizacionManual({ 
                ...formData, 
                items,
                enviar_n8n: enviarN8n 
            });
            
            // Preparamos el objeto para el generador de mensajes
            const cotizacionParaCopiar = {
                ref_mensaje: data.ref_mensaje,
                nombre_carrito: formData.nombre_carrito,
                cedula_carrito: formData.cedula_carrito,
                telefono_carrito: formData.telefono_carrito,
                metodo_pago: formData.metodo_pago,
                metodo_envio: formData.metodo_envio,
                total_pagar: data.total_usd,
                items: items.map(i => {
                    const p = productosDisponibles.find(prod => prod.id === parseInt(i.producto_id));
                    return {
                        producto: p.nombre_producto,
                        codigo_producto: p.codigo_producto,
                        cantidad: i.cantidad,
                        precio_unitario: p.precio_actual,
                        subtotal: (p.precio_actual * i.cantidad).toFixed(2),
                        es_pago_efectivo: i.tipo_precio_elegido === 'oferta_usd'
                    };
                })
            };

            // Guardamos la cotización en el estado para el botón de copiar
            setCotizacionCreada(cotizacionParaCopiar);
            
            // Lógica según el botón presionado
            if (enviarN8n) {
                toast.success('Cotización creada y enviada a WhatsApp');
            } else {
                toast.success('Cotización guardada (Sin enviar)');
                // Copiamos automáticamente al portapapeles
                const mensaje = generarMensajeCotizacion(cotizacionParaCopiar);
                navigator.clipboard.writeText(mensaje);
                toast.info('📋 Mensaje copiado al portapapeles');
            }

            // Limpiamos los campos del formulario
            limpiarFormulario();

        } catch (err) {
            toast.error(err.message);
        } finally {
            setCreando(false);
        }
    };
    const copiarRecienCreada = () => {
        if (!cotizacionCreada) return;
        const mensaje = generarMensajeCotizacion(cotizacionCreada);
        navigator.clipboard.writeText(mensaje)
            .then(() => toast.success('📋 Mensaje copiado al portapapeles'))
            .catch(() => toast.error('No se pudo copiar'));
    };

    const limpiarFormulario = () => {
        // Limpiamos los datos del cliente y productos
        setFormData({ 
            nombre_carrito: '', 
            telefono_carrito: '', 
            cedula_carrito: '', 
            metodo_pago: 'efectivo', 
            metodo_envio: 'delivery', 
            total_pagar_bs: 0, 
            tasa_bcv: 0 
        });
        setItems([{ producto_id: '', cantidad: 1, tipo_precio_elegido: 'normal' }]);

    };

    const columnasItems = [
        { header: 'Código', accessor: 'codigo_producto', render: (v) => v ? <span className="codigo_producto">{v}</span> : '—' },
        { header: 'Producto', accessor: 'producto', render: (v) => <span style={{ fontWeight: '500' }}>{v}</span> },
        { header: 'Variante', accessor: 'variante_elegida', render: (v) => v ? <span style={{ color: '#ff4949', fontWeight: 'bold' }}>{v}</span> : '—'},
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
                <button className={`tab-btn ${activeTab === 'crear' ? 'active' : ''}`} onClick={() => { setActiveTab('crear'); limpiarFormulario(); }}>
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
                <div className="tab-content form-crear-cotizacion">
                    <form onSubmit={handleCrearCotizacion} className="admin-form-card">
                        
                        {/* SI YA SE CREÓ, MOSTRAMOS BOTÓN DE COPIAR */}
                        {cotizacionCreada && (
                            <div style={{ background: 'rgba(39, 174, 96, 0.1)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: '#27ae60', fontWeight: 'bold' }}>✅ Cotización {cotizacionCreada.ref_mensaje} creada con éxito</span>
                                <button type="button" className="btn-reenviar-detalle" onClick={copiarRecienCreada} style={{ background: '#27ae60' }}>
                                    <FaCopy /> Copiar Mensaje
                                </button>
                            </div>
                        )}

                        <h2>Datos del Cliente</h2>
                        <div className="form-grid">
                            <div className="form-group"><label>Nombre</label><input type="text" name="nombre_carrito" value={formData.nombre_carrito} onChange={handleChangeForm} required /></div>
                            <div className="form-group"><label>Cédula</label><input type="text" name="cedula_carrito" value={formData.cedula_carrito} onChange={handleChangeForm} required /></div>
                            <div className="form-group"><label>Teléfono</label><input type="text" name="telefono_carrito" value={formData.telefono_carrito} onChange={handleChangeForm} required /></div>
                        </div>

                        <h2>Métodos</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Pago</label>
                                <select name="metodo_pago" value={formData.metodo_pago} onChange={handleChangeForm}>
                                    <option value="efectivo">Efectivo</option><option value="pago_movil">Pago Móvil</option><option value="punto_venta">Punto de Venta</option><option value="paypal">PayPal</option><option value="binance">Binance</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Envío</label>
                                <select name="metodo_envio" value={formData.metodo_envio} onChange={handleChangeForm}>
                                    <option value="delivery">Delivery</option><option value="retiro">Retiro</option><option value="coordinar">Coordinar</option>
                                </select>
                            </div>
                        </div>

                        <h2>Productos</h2>
                        <div className="items-list">
                            {items.map((item, index) => {
                                const prodSeleccionado = productosDisponibles.find(p => p.id === parseInt(item.producto_id));
                                return (
                                    <div key={index} className="item-row">
                                        <div className="form-group" style={{ flex: 2 }}>
                                            <label>Producto</label>
                                            <select value={item.producto_id} onChange={(e) => handleItemChange(index, 'producto_id', e.target.value)} required>
                                                <option value="">Seleccione...</option>
                                                {productosDisponibles.map(p => (
                                                    <option key={p.id} value={p.id}>{p.codigo_producto} - {p.nombre_producto} (${p.precio_actual})</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group" style={{ flex: 1 }}>
                                            <label>Cant.</label>
                                            <input type="number" min="1" value={item.cantidad} onChange={(e) => handleItemChange(index, 'cantidad', parseInt(e.target.value))} required />
                                        </div>
                                        <div className="form-group" style={{ flex: 1.5 }}>
                                            <label>Precio</label>
                                            <select value={item.tipo_precio_elegido} onChange={(e) => handleItemChange(index, 'tipo_precio_elegido', e.target.value)}>
                                                {!prodSeleccionado && <option value="normal">Normal</option>}
                                                {prodSeleccionado?.requiere_seleccion && prodSeleccionado.opciones_precio ? (
                                                    prodSeleccionado.opciones_precio.map(op => (
                                                        <option key={op.tipo} value={op.tipo}>{op.label} - ${op.precio.toFixed(2)}</option>
                                                    ))
                                                ) : (
                                                    <option value="normal">{prodSeleccionado?.tiene_descuento ? `Oferta ($${prodSeleccionado.precio_actual})` : `Normal ($${prodSeleccionado?.precio_actual || '0'})`}</option>
                                                )}
                                            </select>
                                        </div>
                                        <button type="button" className="btn-delete-item" onClick={() => eliminarItem(index)} disabled={items.length === 1}><FaTrash /></button>
                                    </div>
                                );
                            })}
                        </div>

                        <button type="button" className="btn-add-item" onClick={agregarItem}><FaPlus /> Agregar otro producto</button>

                        <div className="form-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                            
                            {/* Botón 1: Guardar y Copiar (No envía a n8n) */}
                            <button 
                                type="button" 
                                className="btn-reenviar-detalle"
                                onClick={(e) => handleCrearCotizacion(e, false)} 
                                disabled={creando}
                                style={{ 
                                    background: 'rgba(39, 174, 96, 0.2)', 
                                    color: '#27ae60', 
                                    border: '1px solid #27ae60',
                                    padding: '0.8rem 1.5rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontWeight: '600'
                                }}
                            >
                                <FaCopy /> Guardar y Copiar
                            </button>

                            {/* Botón 2: Guardar y Enviar (Envía a n8n) */}
                            <button 
                                type="submit" 
                                className="btn-guardar" 
                                disabled={creando}
                                onClick={(e) => handleCrearCotizacion(e, true)}
                            >
                                {creando ? 'Procesando...' : 'Guardar y Enviar Cotización'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <CambiarEstadoModal isOpen={showEstadoModal} onClose={() => setShowEstadoModal(false)} onSave={handleGuardarEstado} data={cotizacionParaModal} />
        </AdminLayout>
    );
};

export default CotizacionesPage;