import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

/**
 * Hook para obtener la tasa del BCV (USD a VES)
 * Usa la API de exchangerate-api.com
 * La API key se lee desde variables de entorno de Vite
 */

const useVESPrice = () => {
  const [vesRate, setVesRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchVESRate = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Leer API key desde variables de entorno
      const API_KEY = import.meta.env.VITE_EXCHANGE_RATE_API_KEY;
      
      // Si no hay API key, usar tasa de respaldo
      if (!API_KEY) {
        console.warn('⚠️ VITE_EXCHANGE_RATE_API_KEY no configurada. Usando tasa de respaldo.');
        const fallbackRate = 36.50;
        setVesRate(fallbackRate);
        setLastUpdate(new Date());
        setLoading(false);
        return;
      }

      // Verificar caché en sessionStorage
      const cachedRate = sessionStorage.getItem('ves_rate');
      const cachedTimestamp = sessionStorage.getItem('ves_rate_timestamp');
      
      if (cachedRate && cachedTimestamp) {
        const timestamp = parseInt(cachedTimestamp);
        const now = Date.now();
        const oneDay = 24* 60 * 60 * 1000; // 24 horas
        
        if (now - timestamp < oneDay) {
          console.log('📦 Usando tasa de cambio en caché');
          setVesRate(parseFloat(cachedRate));
          setLastUpdate(new Date(timestamp));
          setLoading(false);
          return;
        }
      }

      const response = await axios.get(
        `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`,
        { timeout: 10000 }
      );

      if (response.data.result === 'success') {
        const vesRateValue = response.data.conversion_rates.VES;

        if (vesRateValue) {
          setVesRate(vesRateValue);
          setLastUpdate(new Date(response.data.time_last_update_utc));
          
          // Guardar en caché
          sessionStorage.setItem('ves_rate', vesRateValue.toString());
          sessionStorage.setItem('ves_rate_timestamp', Date.now().toString());
        } else {
          throw new Error('No se encontró la tasa para VES');
        }
      } else {
        throw new Error('Error en la respuesta de la API');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Error al obtener el precio del VES');
      console.error('Error fetching VES rate:', err);
      
      // Usar tasa de respaldo si falla
      const fallbackRate = 36.50;
      setVesRate(fallbackRate);
      setLastUpdate(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  // Función para convertir USD a VES
  const convertUSDtoVES = useCallback((usdAmount) => {
    if (!vesRate) return null;
    const rate = parseFloat(vesRate);
    return {
      usd: usdAmount,
      ves: usdAmount * rate,
      formattedVES: (usdAmount * rate).toFixed(2)
    };
  }, [vesRate]);

  // Función para convertir VES a USD
  const convertVEStoUSD = useCallback((vesAmount) => {
    if (!vesRate) return null;
    const rate = parseFloat(vesRate);
    return {
      ves: vesAmount,
      usd: vesAmount / rate,
      formattedUSD: (vesAmount / rate).toFixed(2)
    };
  }, [vesRate]);

  // Cargar la tasa al montar el hook
  useEffect(() => {
    fetchVESRate();
  }, [fetchVESRate]);

  return {
    vesRate: vesRate ? parseFloat(vesRate).toFixed(2) : null,
    loading,
    error,
    lastUpdate,
    convertUSDtoVES,
    convertVEStoUSD,
    refreshRate: fetchVESRate
  };
};

export default useVESPrice;