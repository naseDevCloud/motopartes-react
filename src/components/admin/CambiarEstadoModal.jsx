// components/admin/CambiarEstadoModal.jsx

import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import { ESTADOS_COTIZACION } from '../../constants/adminConstants';
import EstadoBadge from './EstadoBadge';

/**
 * Modal reutilizable para cambiar el estado de una cotización
 * @param {boolean} isOpen - Controla si el modal está abierto
 * @param {Function} onClose - Función para cerrar el modal
 * @param {Function} onSave - Función para guardar el cambio (recibe el nuevo estado)
 * @param {Object} data - Datos de la cotización actual
 */
const CambiarEstadoModal = ({ isOpen, onClose, onSave, data }) => {
    const [nuevoEstado, setNuevoEstado] = useState('');

    useEffect(() => {
        if (data) {
            setNuevoEstado(data.estado_mensaje || '');
        }
    }, [data]);

    if (!isOpen || !data) return null;

    const handleSave = () => {
        if (!nuevoEstado) {
            alert('Selecciona un estado');
            return;
        }
        onSave(data.id, nuevoEstado);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Cambiar Estado</h3>
                    <button onClick={onClose} className="btn-icon">
                        <FaTimes />
                    </button>
                </div>

                <div className="modal-body">
                    <div className="info-actual">
                        <p><strong>Cotización:</strong> {data.ref_mensaje}</p>
                        <p>
                            <strong>Estado actual:</strong>{' '}
                            <EstadoBadge 
                                estado={data.estado_mensaje} 
                                display={data.estado_display} 
                            />
                        </p>
                    </div>

                    <div className="form-group">
                        <label htmlFor="nuevo-estado">Nuevo Estado:</label>
                        <select
                            id="nuevo-estado"
                            value={nuevoEstado}
                            onChange={(e) => setNuevoEstado(e.target.value)}
                        >
                            <option value="">Seleccionar estado...</option>
                            {ESTADOS_COTIZACION.map((estado) => (
                                <option key={estado.value} value={estado.value}>
                                    {estado.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn-cancelar" onClick={onClose}>
                        Cancelar
                    </button>
                    <button
                        className="btn-guardar"
                        onClick={handleSave}
                        disabled={!nuevoEstado}
                    >
                        Guardar Cambios
                    </button>
                </div>
            </div>
        </div>
    );
};

export default React.memo(CambiarEstadoModal);