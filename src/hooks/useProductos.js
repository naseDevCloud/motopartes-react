// hooks/useProductos.js

import { useState, useCallback } from 'react';
import { adminApi } from '../../endpoint/adminApi';

export const useProductos = () => {
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const cargarProductos = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await adminApi.getProductos();
            setProductos(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const crearProducto = useCallback(async (productoData) => {
        try {
            const data = await adminApi.crearProducto(productoData);
            await cargarProductos();
            return { success: true, data };
        } catch (err) {
            return { success: false, error: err.message };
        }
    }, [cargarProductos]);

    const actualizarProducto = useCallback(async (id, productoData) => {
        try {
            const data = await adminApi.actualizarProducto(id, productoData);
            await cargarProductos();
            return { success: true, data };
        } catch (err) {
            return { success: false, error: err.message };
        }
    }, [cargarProductos]);

    return {
        productos,
        loading,
        error,
        cargarProductos,
        crearProducto,
        actualizarProducto
    };
};