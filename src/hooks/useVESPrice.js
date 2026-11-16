import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * Hook para obtener la tasa del BCV (USD a VES).
 *
 * SEGURIDAD (A2): la tasa se consulta al backend en /api/tasa-bcv/, que es la
 * única fuente de verdad y la misma que aplica el checkout al calcular el
 * total en bolívares.
 *
 * IMPORTANTE: no se cachea en el navegador. Antes se guardaba 24 h en
 * sessionStorage y eso dejaba la tasa "congelada" incluso después de que el
 * administrador cambiara la tasa manual o la API se recuperara. El backend ya
 * cachea la tasa de la API (BCV_RATE_CACHE_SECONDS), así que aquí siempre se
 * pide el valor vigente.
 */

const FALLBACK_RATE = 36.50;

const useVESPrice = () => {
  const [vesRate, setVesRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [fuente, setFuente] = useState(null);

  const fetchVESRate = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get('/tasa-bcv/', { timeout: 10000 });
      const tasa = parseFloat(response.data?.tasa);

      if (!(tasa > 0)) {
        throw new Error('Tasa de cambio inválida');
      }

      setVesRate(tasa);
      setFuente(response.data?.fuente || null);
      setLastUpdate(new Date());
    } catch (err) {
      setError('No se pudo obtener la tasa de cambio');
      console.error('Error fetching VES rate:', err?.message || err);

      // Tasa de respaldo si el backend no responde.
      setVesRate(FALLBACK_RATE);
      setFuente('fallback');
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

  // Cargar la tasa al montar el hook y limpiar la caché antigua de 24 h.
  useEffect(() => {
    try {
      sessionStorage.removeItem('ves_rate');
      sessionStorage.removeItem('ves_rate_timestamp');
    } catch {
      // sessionStorage no disponible (modo privado / SSR)
    }

    // La carga inicial es intencional: el hook debe pedir la tasa al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchVESRate();
  }, [fetchVESRate]);

  return {
    vesRate: vesRate ? parseFloat(vesRate).toFixed(2) : null,
    loading,
    error,
    lastUpdate,
    fuente,
    convertUSDtoVES,
    convertVEStoUSD,
    refreshRate: fetchVESRate
  };
};

export default useVESPrice;
