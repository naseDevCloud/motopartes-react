// components/admin/PrivateRoute.jsx

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authService } from '../../../services/authServices.js';
import { isTokenExpired, getAccessToken } from '../../../utils/secureStorage';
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
        const checkAuth = async () => {
            const token = getAccessToken();
            
            if (!token) {
                setIsAuth(false);
                setIsChecking(false);
                return;
            }
            
            // Verificar expiración del token
            if (isTokenExpired(token)) {
                // Intentar refrescar
                try {
                    await authService.refreshToken();
                    setIsAuth(true);
                } catch {
                    authService.clearSession();
                    setIsAuth(false);
                }
                setIsChecking(false);
                return;
            }
            
            // Token válido, verificar con el backend
            const isValid = await authService.verifyToken();
            setIsAuth(isValid);
            setIsChecking(false);
        };

        checkAuth();
    }, []);

    if (isChecking) {
        return <Spinner loading={true} />;
    }

    if (!isAuth) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    return children;
};

export default PrivateRoute;