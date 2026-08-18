// hooks/useStoreSchedule.js
import { useState, useEffect } from 'react';
import { BASE_URL } from '../../endpoint/api';

export const useStoreSchedule = () => {
    const [schedule, setSchedule] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadSchedule();
        
        // Actualizar cada minuto
        const interval = setInterval(loadSchedule, 60000);
        
        return () => clearInterval(interval);
    }, []);

    const loadSchedule = async () => {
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
        }
    };

    return {
        schedule,
        isOpen,
        loading,
        error,
        currentStatus: schedule?.current_status,
        refreshSchedule: loadSchedule
    };
};