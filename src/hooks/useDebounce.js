import { useEffect, useState } from 'react';

/**
 * Devuelve el valor recibido después de que deje de cambiar durante `delay` ms.
 * Se usa para no consultar la API en cada pulsación del buscador de clientes.
 */
const useDebounce = (value, delay = 350) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timeoutId = setTimeout(() => setDebouncedValue(value), delay);

        return () => clearTimeout(timeoutId);
    }, [value, delay]);

    return debouncedValue;
};

export default useDebounce;
