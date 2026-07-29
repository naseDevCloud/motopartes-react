// hooks/useCotizaciones.js

import { useState, useCallback } from 'react';
import {adminApi} from '../../endpoint/adminApi';
import { toast } from 'react-toastify';

/**
 * Hook para manejar operaciones con cotizaciones
 */
export const useCotizaciones = (onSuccess) => {
    const [selectedCotizacion, setSelectedCotizacion] = useState(null);
    const [expandedId, setExpandedId] = useState(null);
    const [loadingDetalle, setLoadingDetalle] = useState(false);

    /**
     * Ver detalle de una cotización
     */
    const verDetalle = useCallback(async (id) => {
        if (expandedId === id) {
            setExpandedId(null);
            setSelectedCotizacion(null);
            return;
        }

        setLoadingDetalle(true);
        try {
            const data = await adminApi.getCotizacionDetalle(id);
            setSelectedCotizacion(data);
            setExpandedId(id);
        } catch (err) {
            console.error('Error cargando detalle:', err);
            toast.error('Error al cargar el detalle de la cotización');
        } finally {
            setLoadingDetalle(false);
        }
    }, [expandedId]);

    /**
     * Reenviar cotización
     */
    const reenviar = useCallback(async (id) => {
        if (!confirm('¿Estás seguro de reenviar esta cotización?')) return;
        
        try {
            const data = await adminApi.reenviarCotizacion(id);
            toast.succes(data.message);
            if (onSuccess) onSuccess();
        } catch (err) {
            toast.error('Error: ' + err.message);
        }
    }, [onSuccess]);

    /**
     * Cambiar estado de cotización
     */
    const cambiarEstado = useCallback(async (id, nuevoEstado) => {
        try {
            const data = await adminApi.cambiarEstadoCotizacion(id, nuevoEstado);
            toast.success(data.message);
            
            // Actualizar detalle si está abierto
            if (expandedId === id) {
                const detalleData = await adminApi.getCotizacionDetalle(id);
                setSelectedCotizacion(detalleData);
            }
            
            if (onSuccess) onSuccess();
            return true;
        } catch (err) {
            toast.error('Error: ' + err.message);
            return false;
        }
    }, [expandedId, onSuccess]);

    return {
        selectedCotizacion,
        setSelectedCotizacion,
        expandedId,
        loadingDetalle,
        verDetalle,
        reenviar,
        cambiarEstado,
        cerrarDetalle: () => {
            setExpandedId(null);
            setSelectedCotizacion(null);
        }
    };
};