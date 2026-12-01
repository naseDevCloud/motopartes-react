import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * Hook para obtener la tasa del BCV (USD a VES).
 *
 * El backend es la única fuente de verdad: /api/tasa-bcv/ resuelve la tasa
 * (API -> manual del administrador -> última conocida) y responde 503 cuando
 * no hay ninguna. No existe un valor de respaldo local: si la tasa no está
 * disponible se devuelve null y los componentes que muestran Bs bloquean el
 * pago.
 */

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
      const tasa = Number(response.data?.tasa);

      if (!Number.isFinite(tasa) || tasa <= 0) {
        throw new Error('Tasa de cambio inválida');
      }

      setVesRate(tasa);
      setFuente(response.data?.fuente || null);
      setLastUpdate(new Date());
    } catch (err) {
      // Sin tasa: null explícito (nunca un número fijo desactualizado).
      setVesRate(null);
      setFuente('no_disponible');
      setLastUpdate(null);
      setError('Tasa de cambio no disponible');
      console.error(
        'Error fetching VES rate:',
        err?.response?.status || err?.message || err,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Función para convertir USD a VES
  const convertUSDtoVES = useCallback((usdAmount) => {
    if (!vesRate) return null;
    const rate = Number(vesRate);
    return {
      usd: usdAmount,
      ves: usdAmount * rate,
      formattedVES: (usdAmount * rate).toFixed(2),
    };
  }, [vesRate]);

  // Función para convertir VES a USD
  const convertVEStoUSD = useCallback((vesAmount) => {
    if (!vesRate) return null;
    const rate = Number(vesRate);
    return {
      ves: vesAmount,
      usd: vesAmount / rate,
      formattedUSD: (vesAmount / rate).toFixed(2),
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
    vesRate: vesRate !== null ? Number(vesRate).toFixed(2) : null,
    isAvailable: vesRate !== null,
    loading,
    error,
    lastUpdate,
    fuente,
    convertUSDtoVES,
    convertVEStoUSD,
    refreshRate: fetchVESRate,
  };
};

export default useVESPrice;
