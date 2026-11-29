// pages/admin/LoginPage.jsx
// Login dual:
//  - mode="client" (por defecto): clientes -> /login
//  - mode="admin": administradores -> /admin/login

import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaUser, FaLock, FaSignInAlt, FaExclamationTriangle } from 'react-icons/fa';
import { authService } from '../../services/authServices.js';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/admin/login.css';
import '../../styles/auth/auth.css';

const LoginPage = ({ mode = 'client' }) => {
    const isAdmin = mode === 'admin';

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // Solo se aceptan rutas internas para evitar open-redirect.
    const rawRedirect = searchParams.get('redirect');
    const redirectTo =
        rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
            ? rawRedirect
            : '/mi-cuenta';

    const { login: loginCliente, isAuthenticated, isStaff, syncSession } = useAuth();

    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Redirección si ya hay sesión
    useEffect(() => {
        if (isAdmin) {
            const savedUser = authService.getUser();
            if (authService.isAuthenticated() && savedUser?.is_staff) {
                navigate('/admin/panel-admin-main/', { replace: true });
            }
            return;
        }

        // En modo cliente solo redirigimos sesiones de cliente
        if (isAuthenticated && !isStaff) {
            navigate(redirectTo, { replace: true });
        }
    }, [isAdmin, isAuthenticated, isStaff, navigate, redirectTo]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.username || !formData.password) {
            setError('Todos los campos son requeridos');
            return;
        }

        setLoading(true);
        setError('');

        try {
            if (isAdmin) {
                await authService.login(formData.username, formData.password);
                // authService.login escribe los tokens directamente en
                // sessionStorage, sin pasar por AuthContext. Sin esta
                // sincronización el Navbar seguiría viendo `user = null` y
                // AdminRoute expulsaría al administrador recién logueado.
                await syncSession();
                navigate('/admin/panel-admin-main/', { replace: true });
            } else {
                await loginCliente(formData.username, formData.password);
                navigate(redirectTo, { replace: true });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const titulo = isAdmin ? 'Panel Administrativo' : 'Iniciar sesión';
    const subtitulo = isAdmin
        ? 'Acceso exclusivo para administradores'
        : 'Accede a tu cuenta para continuar con tu cotización';

    // "Continuar como invitado" solo tiene sentido en el flujo de compra.
    // El checkout ahora exige sesión, así que se lleva al carrito para no
    // crear un bucle login -> checkout -> login.
    const invitadoTarget = '/carrito-compras';

    return (
        <section className="login-section">
            <div className="login-container">
                <div className="login-header">
                    <div className="login-icon">
                        <FaUser />
                    </div>
                    <h1>{titulo}</h1>
                    <p>{subtitulo}</p>
                </div>

                {error && (
                    <div className="login-error">
                        <FaExclamationTriangle />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label htmlFor="username">
                            <FaUser className="input-icon" />
                            Usuario
                        </label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Ingresa tu usuario"
                            autoComplete="username"
                            disabled={loading}
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">
                            <FaLock className="input-icon" />
                            Contraseña
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Ingresa tu contraseña"
                            autoComplete="current-password"
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-login"
                        disabled={loading}
                    >
                        <FaSignInAlt />
                        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                    </button>
                </form>

                {isAdmin ? (
                    <div className="auth-links">
                        <Link className="auth-link" to="/">
                            ← Volver a la tienda
                        </Link>
                    </div>
                ) : (
                    <div className="auth-links">
                        <Link className="auth-link" to="/recuperar-password">
                            ¿Olvidaste tu contraseña?
                        </Link>
                        <Link
                            className="auth-link strong"
                            to={`/registro?redirect=${encodeURIComponent(redirectTo)}`}
                        >
                            ¿No tienes cuenta? Regístrate
                        </Link>
                        <Link className="auth-link" to={invitadoTarget}>
                            Continuar como invitado
                        </Link>
                    </div>
                )}

                <div className="login-footer">
                    <small>
                        © {new Date().getFullYear()} - {isAdmin ? 'Panel de Administración' : 'Probiker'}
                    </small>
                </div>
            </div>
        </section>
    );
};

export default LoginPage;
