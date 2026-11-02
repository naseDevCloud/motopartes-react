// components/admin/TablaItems.jsx

import React from 'react';

/**
 * Tabla reutilizable para mostrar items del carrito
 * @param {Array} items - Lista de items
 * @param {Array} columns - Configuración de columnas
 */
const TablaItems = ({ items, columns, emptyMessage = 'No hay items para mostrar' }) => {
    if (!items || items.length === 0) {
        return <p className="empty-message">{emptyMessage}</p>;
    }

    return (
        <div className="tabla-items-container">
            <table className="tabla-items">
                <thead>
                    <tr>
                        {columns.map((col, index) => (
                            <th key={index} style={col.style}>
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {items.map((item, rowIndex) => (
                        <tr key={rowIndex}>
                            {columns.map((col, colIndex) => (
                                <td key={colIndex} style={col.style}>
                                    {col.render 
                                        ? col.render(item[col.accessor], item) 
                                        : item[col.accessor]
                                    }
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default React.memo(TablaItems);