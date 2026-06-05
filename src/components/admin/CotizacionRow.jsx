// components/admin/CotizacionRow.jsx

import React from 'react';
import { FaRedo, FaEdit, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { FormatDateOnly } from '../../hooks/FormatDate';
import EstadoBadge from './EstadoBadge';

/**
 * Fila individual de la tabla de cotizaciones
 * @param {Object} cotizacion - Datos de la cotización
 * @param {boolean} isExpanded - Si está expandida
 * @param {Function} onExpand - Función para expandir/colapsar
 * @param {Function} onReenviar - Función para reenviar
 * @param {Function} onCambiarEstado - Función para abrir modal de estado
 */
const CotizacionRow = ({ 
    cotizacion, 
    isExpanded, 
    onExpand, 
    onReenviar, 
    onCambiarEstado 
}) => {
    const handleClick = () => {
        onExpand(cotizacion.id);
    };

    return (
        <tr 
            className={`row-item ${isExpanded ? 'expanded' : ''}`}
            onClick={handleClick}
        >
            <td>
                <span className="ref-codigo">{cotizacion.ref_mensaje}</span>
            </td>
            <td>{cotizacion.nombre_carrito}</td>
            <td>{cotizacion.cedula_carrito}</td>
            <td><strong>{cotizacion.total_formateado}</strong></td>
            <td>Bs. {cotizacion.total_pagar_bs || '0'}</td>
            <td>
                <EstadoBadge 
                    estado={cotizacion.estado_mensaje} 
                    display={cotizacion.estado_display} 
                    size="sm"
                />
            </td>
            <td>{cotizacion.intentos_envio || 0}</td>
            <td>{FormatDateOnly(cotizacion.creado_el)}</td>
            <td onClick={(e) => e.stopPropagation()}>
                <div className="acciones-cell">
                    {cotizacion.estado_mensaje !== 'enviado' && (
                        <button
                            className="btn-accion btn-reenviar"
                            onClick={() => onReenviar(cotizacion.id)}
                            title="Reenviar cotización"
                        >
                            <FaRedo />
                        </button>
                    )}
                    <button
                        className="btn-accion btn-estado"
                        onClick={() => onCambiarEstado(cotizacion)}
                        title="Cambiar estado"
                    >
                        <FaEdit />
                    </button>
                    <button
                        className="btn-accion btn-expand"
                        onClick={handleClick}
                        title={isExpanded ? 'Colapsar' : 'Expandir'}
                    >
                        {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                </div>
            </td>
        </tr>
    );
};

export default React.memo(CotizacionRow);