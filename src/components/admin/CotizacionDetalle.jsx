// components/admin/CotizacionDetalle.jsx

import React, { useState } from 'react';
import { FaTimes, FaRedo, FaEdit, FaCopy, FaFilePdf, FaSpinner } from 'react-icons/fa';
import { FormatDate } from '../../hooks/FormatDate';
import EstadoBadge from './EstadoBadge';
import DetalleSeccion from './DetalleSeccion';
import TablaItems from './TablaItems';
import { toast } from 'react-toastify';
import generarMensajeCotizacion from '../../utils/generateCotizacionMenssage';
import { descargarBlob } from '../../utils/descargarBlob';
import adminApi from '../../services/adminApi';

const CotizacionDetalle = ({ data, isOpen, onClose, onReenviar, onCambiarEstado }) => {
    const [descargandoPDF, setDescargandoPDF] = useState(false);

    if (!isOpen || !data) return null;

    const descargarRecibo = async () => {
        if (descargandoPDF || !data?.id) return;

        setDescargandoPDF(true);
        try {
            const { blob, filename } = await adminApi.descargarCotizacionPDF(data.id);
            descargarBlob(blob, filename);
            toast.success('📄 Recibo PDF descargado', { autoClose: 3000 });
        } catch (error) {
            toast.error(error.message || 'No se pudo descargar el recibo PDF');
        } finally {
            setDescargandoPDF(false);
        }
    };

    const copiarMensajeCotizacion = () => {
        const mensaje = generarMensajeCotizacion(data);

        navigator.clipboard.writeText(mensaje)
            .then(() => {
                toast.success('📋 Mensaje de cotización copiado al portapapeles', {
                    autoClose: 3000,
                });
            })
            .catch((err) => {
                console.error('Error al copiar:', err);
                toast.error('No se pudo copiar el mensaje');
            });
    };

    const columnasItems = [
        { 
            header: 'Código', 
            accessor: 'codigo_producto',
            render: (value) => value ? <span className="codigo_producto">{value}</span> : '—'
        },
        { 
            header: 'Producto', 
            accessor: 'producto',
            render: (value) => <span style={{ fontWeight: '500' }}>{value}</span>
        },

        { header: 'Variante',  accessor: 'variante_elegida',  render: (value) => value ? <span style={{ color: '#ff4949', fontWeight: 'bold' }}>{value}</span> : '—'},
        { header: 'Cantidad', accessor: 'cantidad', style: { textAlign: 'center' } },
        { 
            header: 'Precio Unit.', 
            accessor: 'precio_unitario',
            render: (value) => `$${value}`,
            style: { textAlign: 'right' }
        },
        { 
            header: 'Subtotal', 
            accessor: 'subtotal',
            render: (value) => <strong>${value}</strong>,
            style: { textAlign: 'right' }
        },
    ];

    const seccionCliente = {
        title: 'Información del Cliente',
        fields: [
            { label: 'Nombre', value: data.nombre_carrito },
            { label: 'Cédula', value: data.cedula_carrito },
            { label: 'Teléfono', value: data.telefono_carrito },
            { label: 'Método de pago', value: data.metodo_pago },
            { label: 'Método de envio', value: data.metodo_envio },
        ]
    };

    const seccionFinanciera = {
        title: 'Información Financiera',
        fields: [
            ...(Number(data.monto_descuento_cumpleanos) > 0
                ? [{
                    label: 'Descuento cumpleaños',
                    value: `-$${data.monto_descuento_cumpleanos} (${data.porcentaje_descuento_cumpleanos}%)`
                }]
                : []
            ),
            { label: 'Total USD', value: `$${data.total_pagar}` },
            { label: 'Total Bs', value: `Bs. ${data.total_pagar_bs || '0'}` },
            { label: 'Tasa BCV', value: data.tasa_bcv || '0' },
        ]
    };

    const seccionEstado = {
        title: 'Estado y Envío',
        fields: [
            { 
                label: 'Estado', 
                value: data.estado_mensaje,
                render: (value) => <EstadoBadge estado={value} display={data.estado_display} />
            },
            { 
                label: 'Enviado a n8n', 
                value: data.enviado_n8n ? '✅ Sí' : '❌ No' 
            },
            { label: 'Intentos', value: data.intentos_envio || 0 },
            { label: 'Fecha creación', value: FormatDate(data.creado_el) },
            ...(data.fecha_envio_n8n 
                ? [{ label: 'Fecha envío', value: FormatDate(data.fecha_envio_n8n) }] 
                : []
            ),
        ]
    };

    return (
        <tr className="expanded-row">
            <td colSpan="9">
                <div className="detalle-expandido">
                    <div className="detalle-header">
                        <h3>Detalle de Cotización {data.ref_mensaje}</h3>
                        <div className="detalle-actions">
                            <button className="btn-copiar-mensaje" onClick={copiarMensajeCotizacion} title="Copiar mensaje al portapapeles">
                                <FaCopy /> Copiar Mensaje
                            </button>
                            <button
                                className="btn-descargar-pdf"
                                onClick={descargarRecibo}
                                disabled={descargandoPDF}
                                title="Generar y descargar el recibo en PDF"
                            >
                                {descargandoPDF
                                    ? <FaSpinner className="fa-spin" />
                                    : <FaFilePdf />}
                                {descargandoPDF ? 'Generando...' : 'Descargar Recibo PDF'}
                            </button>
                            <button className="btn-cerrar" onClick={onClose}>
                                <FaTimes />
                            </button>
                        </div>
                    </div>

                    <div className="detalle-grid">
                        <DetalleSeccion {...seccionCliente} />
                        <DetalleSeccion {...seccionFinanciera} />
                        <DetalleSeccion {...seccionEstado} />
                    </div>

                    {data.items && data.items.length > 0 && (
                        <div className="detalle-items">
                            <h4>Productos ({data.items.length})</h4>
                            <TablaItems items={data.items} columns={columnasItems} emptyMessage="No hay productos" />
                        </div>
                    )}

                    {data.ultimo_error && (
                        <div className="error-box">
                            <strong>⚠️ Último Error:</strong>
                            <p>{data.ultimo_error}</p>
                            {data.fecha_ultimo_intento && (
                                <small>{FormatDate(data.fecha_ultimo_intento)}</small>
                            )}
                        </div>
                    )}

                    <div className="detalle-acciones">
                        {data.estado_mensaje !== 'enviado' && (
                            <button className="btn-reenviar" onClick={() => onReenviar(data.id)}>
                                <FaRedo /> Reenviar Cotización
                            </button>
                        )}
                        <button className="btn-cambiar-estado" onClick={() => onCambiarEstado(data)}>
                            <FaEdit /> Cambiar Estado
                        </button>
                    </div>
                </div>
            </td>
        </tr>
    );
};

export default React.memo(CotizacionDetalle);