// components/admin/StatsGrid.jsx

import React from 'react';
import { STATS_CONFIG } from '../../constants/adminConstants';

/**
 * Grid de tarjetas de estadísticas
 * @param {Object} stats - Objeto con los valores de las estadísticas
 */
const StatsGrid = ({ stats }) => {
    if (!stats) return null;

    return (
        <div className="stats-grid">
            {STATS_CONFIG.map((statConfig) => (
                <div key={statConfig.key} className={`stat-card ${statConfig.className}`}>
                    <div className="stat-icon">{statConfig.icon}</div>
                    <div className="stat-info">
                        <h3>{statConfig.label}</h3>
                        <span>{stats[statConfig.key] || 0}</span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default React.memo(StatsGrid);