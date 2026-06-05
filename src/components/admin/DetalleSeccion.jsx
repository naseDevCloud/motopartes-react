// components/admin/DetalleSeccion.jsx

import React from 'react';

/**
 * Componente reutilizable para mostrar una sección de detalle
 * @param {string} title - Título de la sección
 * @param {Array} fields - Array de objetos { label, value, render }
 * @param {string} className - Clase CSS adicional
 */
const DetalleSeccion = ({ title, fields, className = '' }) => {
    if (!fields || fields.length === 0) return null;

    return (
        <div className={`detalle-seccion ${className}`}>
            {title && <h4>{title}</h4>}
            <div className="detalle-campos">
                {fields.map((field, index) => (
                    <div key={index} className="detalle-campo">
                        <strong>{field.label}:</strong>{' '}
                        {field.render ? field.render(field.value) : field.value}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default React.memo(DetalleSeccion);