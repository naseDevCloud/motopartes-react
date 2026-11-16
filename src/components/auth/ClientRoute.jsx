// components/auth/ClientRoute.jsx
// Ruta protegida para CLIENTES (JWT contra /api/auth/cliente/login/).
// Espera a que AuthContext termine de hidratar la sesión (initializing)
// antes de decidir, para no redirigir a un usuario con sesión válida.

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Spinner from '../ui/Spinner';

const ClientRoute = ({ children }) => {
    const { isAuthenticated, initializing } = useAuth();
    const location = useLocation();

    if (initializing) {
        return <Spinner loading={true} />;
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
