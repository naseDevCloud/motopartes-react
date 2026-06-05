// components/admin/CotizacionesTable.jsx

import React from 'react';
import CotizacionRow from './CotizacionRow';
import CotizacionDetalle from './CotizacionDetalle';

/**
 * Tabla completa de cotizaciones con filas expandibles
 * @param {Array} cotizaciones - Lista de cotizaciones
 * @param {number} expandedId - ID de la fila expandida
 * @param {Object} selectedCotizacion - Datos de la cotización seleccionada
 * @param {Function} onExpand - Función para expandir
 * @param {Function} onReenviar - Función para reenviar
 * @param {Function} onCambiarEstado - Función para cambiar estado
 * @param {Function} onCloseDetalle - Función para cerrar detalle
 */
const CotizacionesTable = ({
    cotizaciones,
    expandedId,
    selectedCotizacion,
    onExpand,
    onReenviar,
    onCambiarEstado,
    onCloseDetalle
}) => {
    if (!cotizaciones || cotizaciones.length === 0) {
        return (
            <div className="no-resultados">
                <p>No se encontraron cotizaciones con los filtros seleccionados</p>
            </div>
        );
    }

    return (
        <div className="content-table">
            <table className="table-admin">
                <thead>
                    <tr>
                        <th>Referencia</th>
                        <th>Cliente</th>
                        <th>Cédula</th>
                        <th>Total USD</th>
                        <th>Total Bs</th>
                        <th>Estado</th>
                        <th>Intentos</th>
                        <th>Fecha</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {cotizaciones.map((cotizacion) => (
                        <React.Fragment key={cotizacion.id}>
                            <CotizacionRow
                                cotizacion={cotizacion}
                                isExpanded={expandedId === cotizacion.id}
                                onExpand={onExpand}
                                onReenviar={onReenviar}
                                onCambiarEstado={onCambiarEstado}
                            />
                            <CotizacionDetalle
                                data={selectedCotizacion}
                                isOpen={expandedId === cotizacion.id}
                                onClose={onCloseDetalle}
                                onReenviar={onReenviar}
                                onCambiarEstado={onCambiarEstado}
                            />
                        </React.Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default React.memo(CotizacionesTable);