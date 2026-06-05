// components/admin/PrivateRoute.jsx

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authService } from '../../../../endpoint/authServices.js'; 
import Spinner from '../../ui/Spinner.jsx'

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
            if (authService.isAuthenticated()) {
                // Verificar que el token siga siendo válido
                const isValid = await authService.verifyToken();
                setIsAuth(isValid);
            } else {
                setIsAuth(false);
            }
            setIsChecking(false);
        };
        
        checkAuth();
    }, []);

    if (isChecking) {
        return <Spinner loading={true} />;
    }

    if (!isAuth) {
        // Redirigir al login guardando la ubicación intentada
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    return children;
};

export default PrivateRoute;