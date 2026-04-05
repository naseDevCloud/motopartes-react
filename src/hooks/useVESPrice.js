import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const useVESPrice = () => {
  const [vesRate, setVesRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchVESRate = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const API_KEY = '6468ba94114410b544e89a06'; // Reemplaza con tu API key
      const response = await axios.get(
        `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`
      );
      
      if (response.data.result === 'success') {
        const vesRateValue = response.data.conversion_rates.VES;
        
        if (vesRateValue) {
          setVesRate(vesRateValue);
          setLastUpdate(new Date(response.data.time_last_update_utc));
        } else {
          throw new Error('No se encontró la tasa para VES');
        }
      } else {
        throw new Error('Error en la respuesta de la API');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Error al obtener el precio del VES');
      console.error('Error fetching VES rate:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Función para convertir USD a VES
  const convertUSDtoVES = useCallback((usdAmount) => {
    if (!vesRate) return null;
    return {
      usd: usdAmount,
      ves: usdAmount * vesRate,
      formattedVES: (usdAmount * vesRate).toFixed(2)
    };
  }, [vesRate]);

  // Función para convertir VES a USD
  const convertVEStoUSD = useCallback((vesAmount) => {
    if (!vesRate) return null;
    return {
      ves: vesAmount,
      usd: vesAmount / vesRate,
      formattedUSD: (vesAmount / vesRate).toFixed(2)
    };
  }, [vesRate]);

  // Cargar la tasa al montar el hook
  useEffect(() => {
    fetchVESRate();
  }, [fetchVESRate]);

  return {
    vesRate: vesRate ? vesRate.toFixed(2) : null,           // Precio del VES (1 USD = X VES)
    loading,           // Estado de carga
    error,             // Error si ocurrió alguno
    lastUpdate,        // Última actualización
    convertUSDtoVES,   // Convierte USD a VES
    convertVEStoUSD,   // Convierte VES a USD
    refreshRate: fetchVESRate  // Función para actualizar manualmente
  };
};

export default useVESPrice;