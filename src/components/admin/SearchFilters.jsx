// components/admin/SearchFilters.jsx

import React from 'react';
import { FaSearch } from 'react-icons/fa';
import { ESTADOS_COTIZACION } from '../../constants/adminConstants';

/**
 * Componente de búsqueda y filtros
 * @param {string} busqueda - Valor actual de búsqueda
 * @param {Function} onBusquedaChange - Función para actualizar búsqueda
 * @param {string} filtroEstado - Estado actual del filtro
 * @param {Function} onFiltroChange - Función para actualizar filtro
 */
const SearchFilters = ({ busqueda, onBusquedaChange, filtroEstado, onFiltroChange }) => {
    return (
        <div className="filtros-bar">
            <div className="busqueda-box">
                <FaSearch className="search-icon" />
                <input
                    type="text"
                    placeholder="Buscar por referencia, cliente o cédula..."
                    value={busqueda}
                    onChange={(e) => onBusquedaChange(e.target.value)}
                />
            </div>

            <select
                value={filtroEstado}
                onChange={(e) => onFiltroChange(e.target.value)}
                className="filtro-estado"
            >
                <option value="todos">Todos los estados</option>
                {ESTADOS_COTIZACION.map((estado) => (
                    <option key={estado.value} value={estado.value}>
                        {estado.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default React.memo(SearchFilters);