// components/admin/private-route/AdminRoute.jsx
// Ruta protegida para el PANEL ADMINISTRATIVO.
//
// A diferencia del antiguo PrivateRoute (que solo validaba el token), aquí se
// exige además que la cuenta sea staff/superuser. Un cliente con sesión válida
// que intente entrar a /admin es expulsado a la tienda.
//
// La fuente de verdad es AuthContext: hidrata la sesión con /auth/me/, que
// devuelve `is_staff` e `is_superuser` (PerfilClienteSerializer).

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import Spinner from '../../ui/Spinner';

const AdminRoute = ({ children }) => {
    const { initializing, isAuthenticated, isAdmin } = useAuth();
    const location = useLocation();

    // Esperar a que AuthContext termine de sincronizar la sesión evita
    // redirigir a un administrador que aún tiene un token válido.
    if (initializing) {
        return <Spinner loading={true} />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;
