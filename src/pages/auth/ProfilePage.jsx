// pages/auth/ProfilePage.jsx
// Perfil del cliente + historial de sus cotizaciones

import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
    FaUserCircle,
    FaSignOutAlt,
    FaHistory,
    FaBoxOpen,
    FaStore,
} from 'react-icons/fa';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import Spinner from '../../components/ui/Spinner';
import '../../styles/auth/auth.css';

const ProfilePage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, initializing, logout } = useAuth();

    const [cotizaciones, setCotizaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isAuthenticated) {
            setLoading(false);
            return undefined;
        }

        let active = true;
        setLoading(true);

        api.get('/mis-cotizaciones/')
            .then((res) => {
                if (!active) return;
                setCotizaciones(res.data?.cotizaciones || []);
                setError('');
            })
            .catch(() => {
                if (!active) return;
                setError('No se pudo cargar tu historial de cotizaciones.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [isAuthenticated]);

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    if (initializing && !user) {
        return <Spinner loading={true} />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login?redirect=/mi-cuenta" replace />;
    }

    const nombreCompleto = user?.nombre_completo
        || `${user?.first_name || ''} ${user?.last_name || ''}`.trim()
        || user?.username
        || 'Cliente';

    const iniciales = nombreCompleto
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0]?.toUpperCase())
        .join('');

    return (
        <section className="profile-section">
            <div className="profile-wrapper">
                <header className="profile-header">
                    <div className="profile-avatar">
                        {iniciales || <FaUserCircle />}
                    </div>
                    <div>
                        <h1>Hola, {nombreCompleto}</h1>
                        <p>Gestiona tus datos y revisa el historial de tus cotizaciones.</p>
                    </div>
                </header>

                <div className="profile-card">
                    <h2>Datos personales</h2>

                    <div className="profile-data-grid">
                        <div className="profile-data-item">
                            <span className="label">Nombre</span>
                            <strong>{nombreCompleto}</strong>
                        </div>
                        <div className="profile-data-item">
                            <span className="label">Cédula / RIF</span>
                            <strong>{user?.cedula || 'No registrada'}</strong>
                        </div>
                        <div className="profile-data-item">
                            <span className="label">Teléfono</span>
                            <strong>{user?.telefono || 'No registrado'}</strong>
                        </div>
                        <div className="profile-data-item">
                            <span className="label">Usuario</span>
                            <strong>{user?.username}</strong>
                        </div>
                        <div className="profile-data-item">
                            <span className="label">Correo</span>
                            <strong>{user?.email || 'No registrado'}</strong>
                        </div>
                    </div>

                    <p className="auth-help" style={{ marginTop: '1rem' }}>
                        Estos datos se precargan automáticamente en el Checkout.
                    </p>

                    <div className="profile-actions">
                        <Link to="/tienda/todos-los-productos/" className="btn-secondary">
                            <FaStore /> Ir a la tienda
                        </Link>
                        <button type="button" className="btn-logout" onClick={handleLogout}>
                            <FaSignOutAlt /> Cerrar sesión
                        </button>
                    </div>
                </div>

                <div className="profile-card">
                    <h2>
                        <FaHistory style={{ marginRight: '0.5rem' }} />
                        Mis cotizaciones
                        {!loading && (
                            <span style={{ opacity: 0.55, fontWeight: 400, fontSize: '0.9rem' }}>
                                {' '}({cotizaciones.length})
                            </span>
                        )}
                    </h2>

                    {loading ? (
                        <Spinner loading={true} />
                    ) : error ? (
                        <div className="profile-error">{error}</div>
                    ) : cotizaciones.length === 0 ? (
                        <div className="profile-empty">
                            <FaBoxOpen className="empty-icon" />
                            <p>Todavía no tienes cotizaciones asociadas a tu cuenta.</p>
                            <Link to="/tienda/todos-los-productos/" className="btn-secondary">
                                Explorar productos
                            </Link>
                        </div>
                    ) : (
                        <div className="cotizaciones-list">
                            {cotizaciones.map((cotizacion) => {
                                const items = cotizacion.carrito_detalle?.items || [];

                                return (
                                    <article className="cotizacion-card" key={cotizacion.id}>
                                        <div className="cotizacion-head">
                                            <span className="cotizacion-ref">
                                                {cotizacion.ref_mensaje}
                                            </span>
                                            <span className={`estado-badge estado-${cotizacion.estado_mensaje}`}>
                                                {cotizacion.estado_display || cotizacion.estado_mensaje}
                                            </span>
                                            <span className="cotizacion-total">
                                                {cotizacion.total_formateado}
                                            </span>
                                        </div>

                                        <div className="cotizacion-meta">
                                            <span>{cotizacion.fecha_formateada || cotizacion.creado_el}</span>
                                            <span>Pago: {cotizacion.metodo_pago_display || cotizacion.metodo_pago}</span>
                                            <span>Entrega: {cotizacion.metodo_envio_display || cotizacion.metodo_envio}</span>
                                            {cotizacion.total_pagar_bs && (
                                                <span>Total Bs: {Number(cotizacion.total_pagar_bs).toFixed(2)}</span>
                                            )}
                                        </div>

                                        {items.length > 0 && (
                                            <div className="cotizacion-items">
                                                {items.map((item) => (
                                                    <span key={item.id}>
                                                        {item.cantidad} ×{' '}
                                                        {item.producto?.nombre_producto || 'Producto'}
                                                        {item.variante_elegida && (
                                                            <span className="variante">
                                                                ({item.variante_elegida})
                                                            </span>
                                                        )}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default ProfilePage;
