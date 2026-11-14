// pages/auth/ProfilePage.jsx
// Perfil del cliente + historial de sus cotizaciones

import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
    FaSignOutAlt,
    FaHistory,
    FaBoxOpen,
    FaStore,
    FaWhatsapp,
    FaTimes,
    FaChevronRight,
    FaEnvelope,
    FaPhoneAlt,
    FaIdCard,
} from 'react-icons/fa';
import api, { getImageUrl } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import Spinner from '../../components/ui/Spinner';
import '../../styles/auth/auth.css';

const formatearFecha = (cotizacion) => {
    if (cotizacion?.fecha_formateada) return cotizacion.fecha_formateada;

    if (cotizacion?.creado_el) {
        const fecha = new Date(cotizacion.creado_el);
        if (!Number.isNaN(fecha.getTime())) {
            return fecha.toLocaleDateString('es-VE', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
            });
        }
    }

    return 'Sin fecha';
};

const totalUnidades = (cotizacion) => (
    (cotizacion?.carrito_detalle?.items || []).reduce(
        (acumulado, item) => acumulado + (Number(item.cantidad) || 0),
        0
    )
);

const precio = (valor) => {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero.toFixed(2) : '0.00';
};

// Imagen del ítem respetando la variante elegida.
// Los productos con variantes suelen tener la imagen SOLO en la variante,
// por eso si no hay imagen de producto se usa la primera variante con imagen.
const resolverImagenItem = (item) => {
    const producto = item?.producto || {};
    const variantes = producto.variantes || [];

    const varianteElegida = item?.variante_elegida
        ? variantes.find((variante) => variante.nombre_variante === item.variante_elegida)
        : null;

    const imagen = varianteElegida?.imagen
        || producto.image_producto
        || variantes.find((variante) => variante.imagen)?.imagen;

    return getImageUrl(imagen);
};

// Número de la tienda para wa.me (se puede sobreescribir con VITE_WHATSAPP_NUMBER)
const WHATSAPP_TIENDA = import.meta.env.VITE_WHATSAPP_NUMBER || '584125536602';

const construirLinkWhatsapp = (cotizacion) => {
    const texto = [
        `Hola, soy ${cotizacion?.nombre_carrito || ''}.`,
        `Mi cédula es ${cotizacion?.cedula_carrito || ''}.`,
        `Quisiera información sobre mi cotización *${cotizacion?.ref_mensaje || ''}*.`,
        `Total: ${cotizacion?.total_formateado || ''}`,
    ].join('\n');

    return `https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(texto)}`;
};

const ProfilePage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, initializing, logout } = useAuth();

    const [cotizaciones, setCotizaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Detalle de la cotización seleccionada (modal)
    const [detalle, setDetalle] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) {
            return undefined;
        }

        let active = true;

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

    // Bloquear scroll del body y cerrar el modal con Escape
    useEffect(() => {
        if (!detalle) return undefined;

        const onKeyDown = (event) => {
            if (event.key === 'Escape') setDetalle(null);
        };

        const overflowPrevio = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = overflowPrevio;
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [detalle]);

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    const abrirDetalle = (cotizacion) => {
        setDetalle(cotizacion);
    };

    const cerrarDetalle = () => {
        setDetalle(null);
    };

    const handleContactarWhatsapp = () => {
        if (!detalle) return;
        window.open(construirLinkWhatsapp(detalle), '_blank', 'noopener,noreferrer');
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

    const inicial = nombreCompleto.trim().charAt(0)?.toUpperCase() || 'C';

    const itemsDetalle = detalle?.carrito_detalle?.items || [];

    return (
        <section className="profile-section">
            <div className="profile-wrapper">
                {/* ===== TARJETA DEL USUARIO ===== */}
                <div className="profile-card profile-card-user">
                    <div className="profile-hero">
                        <div className="profile-avatar" aria-hidden="true">
                            {inicial}
                        </div>

                        <div className="profile-hero-info">
                            <span className="profile-eyebrow">Mi cuenta</span>
                            <h1>Hola, {nombreCompleto}</h1>
                            <p className="profile-hero-sub">
                                Gestiona tus datos y revisa el historial de tus cotizaciones.
                            </p>

                            <div className="profile-chips">
                                {user?.email && (
                                    <span className="profile-chip">
                                        <FaEnvelope aria-hidden="true" />
                                        {user.email}
                                    </span>
                                )}
                                {user?.telefono && (
                                    <span className="profile-chip">
                                        <FaPhoneAlt aria-hidden="true" />
                                        {user.telefono}
                                    </span>
                                )}
                                {user?.cedula && (
                                    <span className="profile-chip">
                                        <FaIdCard aria-hidden="true" />
                                        {user.cedula}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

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

                    <p className="auth-help profile-data-note">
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

                {/* ===== HISTORIAL DE COTIZACIONES ===== */}
                <div className="profile-card">
                    <div className="profile-card-head">
                        <h2>
                            <FaHistory aria-hidden="true" />
                            Mis cotizaciones
                            {!loading && (
                                <span className="profile-count">{cotizaciones.length}</span>
                            )}
                        </h2>
                        {!loading && cotizaciones.length > 0 && (
                            <span className="profile-card-hint">
                                Toca una cotización para ver el detalle
                            </span>
                        )}
                    </div>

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
                        <div className="profile-quotes-list">
                            {cotizaciones.map((cotizacion) => {
                                const unidades = totalUnidades(cotizacion);

                                return (
                                    <div
                                        className="profile-quote-card"
                                        key={cotizacion.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => abrirDetalle(cotizacion)}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Enter' || event.key === ' ') {
                                                event.preventDefault();
                                                abrirDetalle(cotizacion);
                                            }
                                        }}
                                        aria-label={`Ver detalle de la cotización ${cotizacion.ref_mensaje}`}
                                    >
                                        <div className="profile-quote-head">
                                            <div className="profile-quote-ident">
                                                <span className="profile-quote-ref">
                                                    {cotizacion.ref_mensaje}
                                                </span>
                                                <span className="profile-quote-date">
                                                    {formatearFecha(cotizacion)}
                                                </span>
                                            </div>

                                            <span className={`profile-status profile-status-${cotizacion.estado_mensaje}`}>
                                                {cotizacion.estado_display || cotizacion.estado_mensaje}
                                            </span>
                                        </div>

                                        <div className="profile-quote-body">
                                            <span className="profile-quote-total">
                                                {cotizacion.total_formateado}
                                            </span>
                                            <span className="profile-quote-units">
                                                {unidades} {unidades === 1 ? 'unidad' : 'unidades'}
                                            </span>
                                        </div>

                                        <div className="profile-quote-foot">
                                            <span className="profile-quote-meta">
                                                Pago: {cotizacion.metodo_pago_display || cotizacion.metodo_pago}
                                            </span>
                                            <span className="profile-quote-link">
                                                Ver detalle <FaChevronRight aria-hidden="true" />
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* ===== MODAL DE DETALLE ===== */}
            {detalle && (
                <div
                    className="quote-modal-overlay"
                    role="presentation"
                    onClick={cerrarDetalle}
                >
                    <div
                        className="quote-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="quote-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <header className="quote-modal-head">
                            <div className="quote-modal-title">
                                <span className="quote-modal-eyebrow">Detalle de cotización</span>
                                <h3 id="quote-modal-title">{detalle.ref_mensaje}</h3>
                                <p className="quote-modal-sub">
                                    {formatearFecha(detalle)}
                                    {detalle.metodo_pago_display && ` · ${detalle.metodo_pago_display}`}
                                    {detalle.metodo_envio_display && ` · ${detalle.metodo_envio_display}`}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="quote-modal-close"
                                onClick={cerrarDetalle}
                                aria-label="Cerrar detalle"
                            >
                                <FaTimes aria-hidden="true" />
                            </button>
                        </header>

                        <div className="quote-modal-summary">
                            <div className="quote-summary-item">
                                <span className="quote-summary-label">Estado</span>
                                <span className={`profile-status profile-status-${detalle.estado_mensaje}`}>
                                    {detalle.estado_display || detalle.estado_mensaje}
                                </span>
                            </div>

                            <div className="quote-summary-item">
                                <span className="quote-summary-label">Total USD</span>
                                <strong className="quote-summary-total">
                                    {detalle.total_formateado}
                                </strong>
                            </div>

                            {Number(detalle.total_pagar_bs) > 0 && (
                                <div className="quote-summary-item">
                                    <span className="quote-summary-label">Total Bs</span>
                                    <strong className="quote-summary-bs">
                                        {precio(detalle.total_pagar_bs)} Bs
                                    </strong>
                                </div>
                            )}
                        </div>

                        <div className="quote-modal-items">
                            {itemsDetalle.length === 0 ? (
                                <p className="quote-modal-empty">
                                    Esta cotización no tiene productos registrados.
                                </p>
                            ) : (
                                itemsDetalle.map((item) => {
                                    const producto = item.producto || {};
                                    const imagen = resolverImagenItem(item);

                                    return (
                                        <div className="quote-item" key={item.id}>
                                            <div className="quote-item-img">
                                                {imagen ? (
                                                    <img
                                                        src={imagen}
                                                        alt={producto.nombre_producto || 'Producto'}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <FaBoxOpen aria-hidden="true" />
                                                )}
                                            </div>

                                            <div className="quote-item-info">
                                                <span className="quote-item-name">
                                                    {producto.nombre_producto || 'Producto'}
                                                </span>

                                                {item.variante_elegida && (
                                                    <span className="quote-item-variant">
                                                        Variante: {item.variante_elegida}
                                                    </span>
                                                )}

                                                {item.tipo_precio_elegido_display && (
                                                    <span className="quote-item-price-type">
                                                        {item.tipo_precio_elegido_display}
                                                    </span>
                                                )}

                                                <span className="quote-item-qty">
                                                    {item.cantidad} × ${precio(item.precio_unitario)}
                                                </span>
                                            </div>

                                            <span className="quote-item-subtotal">
                                                ${precio(item.total)}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        <footer className="quote-modal-foot">
                            <button
                                type="button"
                                className="btn-whatsapp-big"
                                onClick={handleContactarWhatsapp}
                            >
                                <FaWhatsapp aria-hidden="true" />
                                Contactar por WhatsApp
                            </button>

                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={cerrarDetalle}
                            >
                                Volver al historial
                            </button>
                        </footer>
                    </div>
                </div>
            )}
        </section>
    );
};

export default ProfilePage;
