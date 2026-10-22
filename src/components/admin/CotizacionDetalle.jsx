// components/admin/CotizacionDetalle.jsx

import React from 'react';
import { FaTimes, FaRedo, FaEdit,  FaCopy } from 'react-icons/fa';
import { FormatDate } from '../../hooks/FormatDate';
import EstadoBadge from './EstadoBadge';
import DetalleSeccion from './DetalleSeccion';
import TablaItems from './TablaItems';
import { toast } from 'react-toastify';

/**
 * Componente de detalle expandible para una cotización
 * @param {Object} data - Datos completos de la cotización
 * @param {boolean} isOpen - Si el detalle está abierto
 * @param {Function} onClose - Función para cerrar
 * @param {Function} onReenviar - Función para reenviar
 * @param {Function} onCambiarEstado - Función para cambiar estado
 */
const CotizacionDetalle = ({ data, isOpen, onClose, onReenviar, onCambiarEstado }) => {
    if (!isOpen || !data) return null;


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

const generarMensajeCotizacion = (cot) => {
    let mensaje = '';

    // Encabezado
    mensaje += `🏍️ *COTIZACIÓN #${cot.ref_mensaje}*\n\n`;
    mensaje += `*Cliente:* ${cot.nombre_carrito}\n`;
    mensaje += `*Cédula:* ${cot.cedula_carrito}\n`;
    mensaje += `*Fecha:* ${FormatDate(cot.creado_el)}\n\n`;

    // Productos
    mensaje += `━━━━━━━━━━━━━━━━\n`;
    mensaje += `*PRODUCTOS SOLICITADOS:*\n`;

    if (cot.items && cot.items.length > 0) {
        cot.items.forEach((item) => {
            mensaje += `📦 *${item.producto}*\n`;
            if (item.codigo_producto) {
                mensaje += `   REF: ${item.codigo_producto}\n`;
            }
            mensaje += `   Cantidad: ${item.cantidad} | Precio: $${item.precio_unitario} | Subtotal: $${item.subtotal}\n`;

            // ✅ NUEVO: Indicar si el producto se paga en efectivo por oferta
            if (item.es_pago_efectivo || item.tipo_precio_elegido === 'oferta_usd') {
                mensaje += `   💵 *Pago en efectivo por oferta*\n`;
            }
        });
    } else {
        mensaje += `📦 Sin productos\n`;
    }

    mensaje += `━━━━━━━━━━━━━━━━\n\n`;

    // Totales
    mensaje += `💰 *TOTAL $: $${cot.total_pagar}*\n`;
    if (cot.total_pagar_bs) {
        mensaje += `💰 *TOTAL Bs: ${cot.total_pagar_bs}*\n`;
    }

    // ✅ NUEVO: Aviso general si la cotización incluye pago en efectivo
    const incluyeEfectivo = cot.incluye_pago_efectivo ||
        (cot.items && cot.items.some(i => i.es_pago_efectivo || i.tipo_precio_elegido === 'oferta_usd'));

    if (incluyeEfectivo) {
        mensaje += `\n⚠️ *AVISO:* Esta cotización incluye producto(s) con oferta válida SOLO pagando en *efectivo USD*. El monto en efectivo se te confirmará al coordinar el pago.\n`;
    }

    mensaje += `\n💳 *Método de pago:* ${cot.metodo_pago_display || cot.metodo_pago}\n`;
    mensaje += `   *Método de envío:* ${cot.metodo_envio_display || cot.metodo_envio}\n\n`;

    // Instrucciones
    mensaje += `✨ *¿Cómo finalizar tu compra?*\n`;
    mensaje += `1️⃣ Realiza el pago por ${cot.metodo_pago_display || cot.metodo_pago}\n`;
    mensaje += `2️⃣ Envía tu comprobante a este WhatsApp\n`;
    mensaje += `3️⃣ Coordina la entrega con nuestra tienda\n\n`;

    mensaje += `⚠️ *Importante:* Esta cotización tiene validez de 24 horas.\n`;
    mensaje += `¿Tienes alguna duda? ¡Estamos para ayudarte! 🤝\n\n`;

    // Si es retiro en tienda
    if (cot.metodo_envio === 'retiro' || cot.metodo_envio_display?.includes('Retiro')) {
        mensaje += `🏪 *RETIRO EN TIENDA:*\n`;
        mensaje += `━━━━━━━━━━━━━━━━\n`;
        mensaje += `📍 *Dirección:* Av. Principal, C.C. Probiker, Local 5\n`;
        mensaje += `🕐 *Horario:* Lun-Vie 8AM-5PM | Sáb 8AM-2PM\n`;
        mensaje += `📄 *Requisitos:* Comprobante + Cédula\n`;
        mensaje += `✨ *Listo en 2 horas*\n`;
    }

    return mensaje;
};

    // Configuración de columnas para items
    const columnasItems = [
    { 
        header: 'Código', 
        accessor: 'codigo_producto',
        render: (value) => value ? (
            <span className="codigo_producto">
                {value}
            </span>
        ) : '—'
    },
    { 
        header: 'Producto', 
        accessor: 'producto',
        render: (value) => <span style={{ fontWeight: '500' }}>{value}</span>
    },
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

    // Configuración de secciones de detalle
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

                    {/* Items del carrito */}
                    {data.items && data.items.length > 0 && (
                        <div className="detalle-items">
                            <h4>Productos ({data.items.length})</h4>
                            <TablaItems 
                                items={data.items} 
                                columns={columnasItems}
                                emptyMessage="No hay productos en esta cotización"
                            />
                        </div>
                    )}

                    {/* Error */}
                    {data.ultimo_error && (
                        <div className="error-box">
                            <strong>⚠️ Último Error:</strong>
                            <p>{data.ultimo_error}</p>
                            {data.fecha_ultimo_intento && (
                                <small>{FormatDate(data.fecha_ultimo_intento)}</small>
                            )}
                        </div>
                    )}

                    {/* Acciones */}
                    <div className="detalle-acciones">
                        {data.estado_mensaje !== 'enviado' && (
                            <button 
                                className="btn-reenviar"
                                onClick={() => onReenviar(data.id)}
                            >
                                <FaRedo /> Reenviar Cotización
                            </button>
                        )}
                        <button 
                            className="btn-cambiar-estado"
                            onClick={() => onCambiarEstado(data)}
                        >
                            <FaEdit /> Cambiar Estado
                        </button>
                    </div>
                </div>
            </td>
        </tr>
    );
};

export default React.memo(CotizacionDetalle);