// components/admin/PrivateRoute.jsx

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authService } from '../../../services/authServices.js';
import { getAccessToken, isTokenExpired } from '../../../utils/secureStorage';
import Spinner from '../../ui/Spinner.jsx';

/**
 * Ruta protegida para el panel admin
 * Redirige al login si no está autenticado
 */
const PrivateRoute = ({ children }) => {
    const location = useLocation();
    const [isChecking, setIsChecking] = React.useState(true);
    const [isAuth, setIsAuth] = React.useState(false);

    React.useEffect(() => {
        let isMounted = true; // Para evitar actualizar estado si el componente se desmonta

        const checkAuth = async () => {
            try {
                const token = getAccessToken();
                
                if (!token) {
                    if (isMounted) setIsAuth(false);
                    if (isMounted) setIsChecking(false);
                    return;
                }
                
                // Verificar expiración del token localmente
                if (isTokenExpired(token)) {
                    // Intentar refrescar
                    try {
                        await authService.refreshToken();
                        if (isMounted) setIsAuth(true);
                    } catch {
                        authService.clearSession();
                        if (isMounted) setIsAuth(false);
                    }
                    if (isMounted) setIsChecking(false);
                    return;
                }
                
                // Token válido, verificar con backend
                const isValid = await authService.verifyToken();
                if (isMounted) setIsAuth(isValid);
            } catch (error) {
                if (isMounted) setIsAuth(false);
            } finally {
                if (isMounted) setIsChecking(false);
            }
        };

        checkAuth();

        // Cleanup function
        return () => {
            isMounted = false;
        };
    }, []); // ← SOLO se ejecuta UNA VEZ al montar

    // Mostrar spinner mientras verifica
    if (isChecking) {
        return <Spinner loading={true} />;
    }

    // Redirigir al login si no está autenticado
    if (!isAuth) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    return children;
};

export default PrivateRoute;