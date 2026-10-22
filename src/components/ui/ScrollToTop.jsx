import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Componente global para resetear el scroll al cambiar de ruta.
 * Debe colocarse dentro del BrowserRouter y antes de las Routes.
 */
const ScrollToTop = () => {
    const { pathname, search } = useLocation();

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant' // 'auto' también funciona
        });
    }, [pathname, search]);

    return null;
};

export default ScrollToTop;