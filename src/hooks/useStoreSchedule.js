import { useState, useEffect, useCallback } from 'react';
import { BASE_URL } from '../services/api';

export const useStoreSchedule = () => {
    const [schedule, setSchedule] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [initialized, setInitialized] = useState(false); // ← NUEVO

    const loadSchedule = useCallback(async () => {
        try {
            const response = await fetch(`${BASE_URL}/public/schedule/`);
            if (!response.ok) throw new Error('Error al cargar horario');
            
            const data = await response.json();
            setSchedule(data.schedule);
            setIsOpen(data.schedule.current_status.is_open);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Error loading schedule:', err);
        } finally {
            setLoading(false);
            setInitialized(true); // ← NUEVO
        }
    }, []);

    useEffect(() => {
        loadSchedule();
        const interval = setInterval(loadSchedule, 60000);
        return () => clearInterval(interval);
    }, [loadSchedule]);

    return {
        schedule,
        isOpen,
        loading,
        error,
        initialized, // ← NUEVO: indica si ya intentó cargar al menos una vez
        currentStatus: schedule?.current_status,
        refreshSchedule: loadSchedule
    };
};