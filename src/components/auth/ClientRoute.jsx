// components/auth/ClientRoute.jsx
// Ruta protegida para CLIENTES (JWT contra /api/auth/cliente/login/).
// Espera a que AuthContext termine de hidratar la sesión (initializing)
// antes de decidir, para no redirigir a un usuario con sesión válida.
//
// Un administrador NUNCA navega el flujo de cliente (/mi-cuenta, checkout):
// se le envía a su panel. Esto complementa el 403 del backend.

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Spinner from '../ui/Spinner';

const ClientRoute = ({ children }) => {
    const { isAuthenticated, isAdmin, initializing } = useAuth();
    const location = useLocation();

    if (initializing) {
        return <Spinner loading={true} />;
    }

    if (isAdmin) {
        return <Navigate to="/admin/panel-admin-main/" replace />;
    }

    if (!isAuthenticated) {
        const target = `${location.pathname}${location.search}`;
        return (
            <Navigate
                to={`/login?redirect=${encodeURIComponent(target)}`}
                replace
                state={{ from: location }}
            />
        );
    }

    return children;
};

export default ClientRoute;
