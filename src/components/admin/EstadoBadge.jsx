// components/admin/EstadoBadge.jsx

import React from 'react';

/*
 * Badge reutilizable para mostrar el estado de una cotización
 * @param {string} estado - Código del estado (ej: 'pendiente')
 * @param {string} display - Texto a mostrar (opcional, usa el estado si no se proporciona)
 * @param {string} size - Tamaño: 'sm', 'md', 'lg'
 */
const EstadoBadge = ({ estado, display, size = 'md' }) => {
    const badgeClasses = {
        pendiente: 'badge-pendiente',
        procesado: 'badge-procesado',
        enviado: 'badge-enviado',
        error_envio: 'badge-error',
        reintentando: 'badge-reintentando',
        entregado: 'badge-entregado',
        cancelado: 'badge-cancelado',
    };

    const sizeClasses = {
        sm: 'badge-sm',
        md: 'badge-md',
        lg: 'badge-lg',
    };

    return (
        <span className={`estado-badge ${badgeClasses[estado] || ''} ${sizeClasses[size] || ''}`}>
            {display || estado}
        </span>
    );
};

export default React.memo(EstadoBadge);