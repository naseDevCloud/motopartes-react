// hooks/useAdminDashboard.js

import { useState, useEffect, useCallback } from 'react';
import {adminApi} from '../../endpoint/adminApi';

/**
 * Hook principal para la lógica del dashboard
 */
export const useAdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [cotizaciones, setCotizaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const cargarDatos = useCallback(async () => {
        setLoading(true);
        setError(null);
        
        try {
            const [statsData, cotizacionesData] = await Promise.all([
                adminApi.getDashboardStats(),
                adminApi.getCotizaciones()
            ]);
            
            setStats(statsData);
            setCotizaciones(cotizacionesData);
        } catch (err) {
            setError(err.message);
            console.error('Error cargando dashboard:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    return {
        stats,
        cotizaciones,
        loading,
        error,
        recargar: cargarDatos
    };
};