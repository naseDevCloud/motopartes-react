// src/components/cart/CartPage.jsx

import '../../styles/cart/cartPage.css';
import { Link, useNavigate } from 'react-router-dom';
import SummaryBox from './SummaryBox';
import StepShop from '../ui/StepShop';
import ItemCart from './ItemCart';
import useCartData from '../../hooks/useCartData';
import useVESPrice from '../../hooks/useVESPrice';
import { useStepValidation } from '../../hooks/useStepValidation';
import { useCheckout } from '../../contexts/CheckoutContext';
import { useAuth } from '../../contexts/AuthContext';
import { useStoreSchedule } from '../../hooks/useStoreSchedule';
import { FiShoppingBag } from "react-icons/fi";
import { FaUserShield } from "react-icons/fa";
import Spinner from '../ui/Spinner';
import { useEffect, useRef, useState } from 'react';

// Mensaje único para el aviso del carrito y el botón deshabilitado.
const ADMIN_CHECKOUT_MESSAGE = 'Los administradores no pueden hacer checkout desde aquí. Usa el Panel de Administración para crear cotizaciones manuales.';

const CartPage = ({ updateCartCount }) => {
    useStepValidation(1);

    const navigate = useNavigate();
    const { isAuthenticated, isAdmin } = useAuth();
    const { setCurrentStep } = useCheckout();
    const { cartItem, setCartItem, cartTotal, setCartTotal, loading: cartLoading, refreshCart, cart_code } = useCartData();
    const { vesRate } = useVESPrice();
    const { isOpen, currentStatus, schedule, initialized } = useStoreSchedule();
    const dialogRef = useRef(null);
    const [modalClosed, setModalClosed] = useState(false);

    const horario = schedule?.days || {};
    const scheduleLoading = !initialized;

    // La falta de tasa NO bloquea la página: el carrito se puede ver y editar.
    // El aviso y el bloqueo del pago los muestra SummaryBox.
    const isLoading = cartLoading || scheduleLoading;

    useEffect(() => {
        if (cartItem.length >= 1) setCurrentStep(1);
    }, [setCurrentStep, cartItem.length]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const shouldOpen = cartItem.length >= 1 && schedule !== null && !modalClosed && !dialog.open;
        if (shouldOpen) dialog.showModal();
    }, [cartItem.length, schedule, modalClosed]);

    const closeDialog = () => {
        if (dialogRef.current) {
            dialogRef.current.close();
            setModalClosed(true);
        }
    };

    // ✅ Si no hay sesión de cliente, el checkout requiere iniciar sesión.
    // Un administrador nunca compra desde la tienda pública: su flujo es la
    // creación manual de cotizaciones en el panel.
    const handleProceedToCheckout = () => {
        if (isAdmin) {
            navigate('/admin/panel-admin-main/');
            return;
        }

        if (!isAuthenticated) {
            navigate(`/login?redirect=${encodeURIComponent('/checkout-compras')}`);
            return;
        }
        navigate('/checkout-compras');
    };

    if (isLoading) return <section className='section-cart_shop'><Spinner loading={true} /></section>;

    if (cartItem.length < 1) {
    return (
        <section className='section-cart_shop'>
            <div className="alert-cart_shop">
                <span className="alert-eyebrow">Tu carrito</span>
                <span className="alert-icon">
                    <FiShoppingBag />
                </span>
                <h2 className="alert-title">Tu carrito está vacío</h2>
                <p className="alert-text">
                    Aún no has agregado productos. Explora nuestro catálogo y
                    encuentra lo que tu moto necesita.
                </p>
                <Link to={'/tienda/todos-los-productos/'} className='boton-not_cart'>
                    Ver productos <span aria-hidden="true">→</span>
                </Link>
            </div>
        </section>
    );
}

    return (
        <section className='section-cart_shop'>
            <dialog ref={dialogRef} className='modal-horario'>
                <div className="modal-content_horario">
                    {scheduleLoading ? (
                        <div className="modal-loading">
                            <Spinner loading={true} />
                            <p>Cargando horario...</p>
                        </div>
                    ) : (
                        <>
                            <div className="modal-header">
                                <span className="modal-eyebrow">Atención al cliente</span>
                                <h3>Horario de atención</h3>
                                <p className="modal-subtitle">
                                    Saludo biker, los pedidos se procesarán en los siguientes horarios:
                                </p>
                            </div>

                            <ul className="modal-schedule">
                                {Object.entries(horario).map(([day, info]) =>
                                    info.is_open && (
                                        <li key={day} className="schedule-item">
                                            <span className="schedule-day">{info.day_name}</span>
                                            <span className="schedule-time">
                                                {info.opening_time} — {info.closing_time}
                                            </span>
                                        </li>
                                    )
                                )}
                            </ul>

                            <button onClick={closeDialog} className="btn-close-modal">
                                Entendido
                            </button>
                        </>
                    )}
                </div>
            </dialog>

            <div className="content-cart_shop">
                <StepShop paso={1} />
                <div className='cart-box'>
                    {isAdmin && (
                        <div className="cart-admin-warning" role="alert">
                            <FaUserShield
                                className="cart-admin-warning-icon"
                                aria-hidden="true"
                            />
                            <div className="cart-admin-warning-text">
                                <strong>Modo administrador</strong>
                                <p>{ADMIN_CHECKOUT_MESSAGE}</p>
                            </div>
                            <Link
                                to="/admin/cotizaciones"
                                className="cart-admin-warning-link"
                            >
                                Crear cotización manual <span aria-hidden="true">→</span>
                            </Link>
                        </div>
                    )}
                    <header className="text_cart">
                        <div className="text_cart-heading">
                            <span className="cart-eyebrow">Tu selección</span>
                            <h2 className="title-cart">Mi Carrito</h2>
                        </div>
                        <Link to={'/tienda/todos-los-productos/'} className="cart-link">
                            Ver más productos <span aria-hidden="true">→</span>
                        </Link>
                    </header>

                    <div className='content-box_cart'>
                        <table className='table-box_cart'>
                            <thead>
                                <tr className='description-row'>
                                    <th>Productos Detallados</th>
                                    <th>Cantidad</th>
                                    <th>Total</th>
                                    {/* Aquí ya NO va el th vacío */}
                                </tr>
                            </thead>
                            <tbody>
                                {cartItem.map(item => (
                                    <ItemCart
                                        key={item.id}
                                        item={item}
                                        cartCode={cart_code}
                                        setCartTotal={setCartTotal}
                                        cartItem={cartItem}
                                        setCartItem={setCartItem}
                                        updateCartCount={updateCartCount}
                                        refreshCart={refreshCart}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <SummaryBox
                    cartTotal={cartTotal}
                    bcv={vesRate}
                    isOpen={isOpen}
                    currentStatus={currentStatus}
                    onProceed={handleProceedToCheckout}
                    checkoutBlocked={isAdmin}
                    blockedMessage={ADMIN_CHECKOUT_MESSAGE}
                />
            </div>
        </section>
    );
};

export default CartPage;