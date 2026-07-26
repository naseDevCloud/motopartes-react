import { useState, useCallback } from 'react';
import api from '../../endpoint/api';

const generateRandomAlphanumeric = (length = 15) => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        result += characters[randomIndex];
    }
    return result;
};

export const useCartCode = () => {
    const [cartCode, setCartCode] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const verifyCode = async (code) => {
        try {
            const response = await api.get(`/verificar-carrito/?codigo=${code}`);
            return response.data.existe;
        } catch (err) {
            console.error('Error al verificar código:', err);
            throw err;
        }
    };

    const generateUniqueCode = useCallback(async (maxAttempts = 10) => {
        setIsLoading(true);
        setError(null);

        try {
            let code;
            let exists = true;
            let attempts = 0;

            while (exists && attempts < maxAttempts) {
                code = generateRandomAlphanumeric();
                exists = await verifyCode(code);
                attempts++;

                if (attempts >= maxAttempts) {
                    throw new Error('No se pudo generar un código único');
                }
            }

            localStorage.setItem('cart_code', code);
            setCartCode(code);
            return code;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const getOrCreateCartCode = useCallback(async () => {
        // ✅ PRIMERO verificar si ya hay código en localStorage
        const existingCode = localStorage.getItem('cart_code');
        
        if (existingCode) {
            // Verificar que no esté procesado
            try {
                const exists = await verifyCode(existingCode);
                if (!exists) {
                    // No existe en BD, está disponible para usar
                    setCartCode(existingCode);
                    return existingCode;
                }
                // Si existe en BD, ya fue procesado, generar nuevo
                console.log('Código existente ya procesado, generando nuevo...');
            } catch (err) {
                // Si hay error de red, usar el código local
                console.error('Error al verificar, usando código local:', err);
                setCartCode(existingCode);
                return existingCode;
            }
        }

        // Solo generar nuevo si no hay código o está procesado
        return await generateUniqueCode();
    }, [generateUniqueCode]);

    const clearCartCode = useCallback(() => {
        localStorage.removeItem('cart_code');
        setCartCode(null);
    }, []);

    return {
        cartCode,
        isLoading,
        error,
        generateUniqueCode,
        getOrCreateCartCode,
        clearCartCode
    };
};