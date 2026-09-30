import '../../styles/cart/cartPage.css'
import { Link } from 'react-router-dom';
import SummaryBox from './SummaryBox'
import StepShop from '../ui/StepShop'
import ItemCart from './ItemCart'
import useCartData from '../../hooks/useCartData'
import useVESPrice from '../../hooks/useVESPrice'
import { useStepValidation } from '../../hooks/useStepValidation';
import { useCheckout } from '../../contexts/CheckoutContext'
import { useStoreSchedule } from '../../hooks/useStoreSchedule';
import { GoAlertFill } from "react-icons/go";
import Spinner from '../ui/Spinner';
import { useEffect, useRef, useState } from 'react';

const CartPage = ({ updateCartCount }) => {
    useStepValidation(1);
    
    const { setCurrentStep } = useCheckout();
    const { cartItem, setCartItem, cartTotal, setCartTotal, loading: cartLoading } = useCartData();
    const { vesRate } = useVESPrice();
    const { isOpen, currentStatus, schedule, initialized } = useStoreSchedule(); // ← Agregado initialized
    const dialogRef = useRef(null);
    const [modalClosed, setModalClosed] = useState(false); // ← NUEVO: controla si ya se cerró
    
    const horario = schedule?.days || {};
    const scheduleLoading = !initialized; // ← NUEVO: el schedule aún no cargó por primera vez

    // ✅ Determinar si estamos cargando algo
    const isLoading = cartLoading || vesRate === null || scheduleLoading;

    useEffect(() => {
        if (cartItem.length >= 1) {
            setCurrentStep(1);
        }
    }, [setCurrentStep, cartItem.length]);

    // ✅ Control del modal
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        // Solo abrir si:
        // 1. Hay productos en el carrito
        // 2. El schedule ya cargó (schedule !== null)
        // 3. El usuario no lo ha cerrado todavía
        // 4. El modal no está ya abierto
        const shouldOpen = 
            cartItem.length >= 1 && 
            schedule !== null && 
            !modalClosed && 
            !dialog.open;

        if (shouldOpen) {
            dialog.showModal();
        }
    }, [cartItem.length, schedule, modalClosed]);

    const closeDialog = () => {
        if (dialogRef.current) {
            dialogRef.current.close();
            setModalClosed(true); // ← Marcar como cerrado para no reabrir
        }
    };

    // ✅ Loading global (carrito o schedule o vesRate)
    if (isLoading) {
        return (
            <section className='section-cart_shop'>
                <Spinner loading={true} />
            </section>
        );
    }
    
    if (cartItem.length < 1) {
        return (
            <section className='section-cart_shop'>
                <div className="alert-cart_shop">
                    <GoAlertFill />
                    <p>No cuentas con productos en el carrito de compras.</p>
                    <button className='boton-not_cart'>
                        <Link to={'/tienda/todos-los-productos/'}>Ver productos</Link>
                    </button>
                </div>
            </section>
        );
    }
    
    return (
        <section className='section-cart_shop'>
            <dialog ref={dialogRef} className='modal-horario'>
                <div className="modal-content_horario">
                    {/* ✅ Loading dentro del modal si aún no hay datos */}
                    {scheduleLoading ? (
                        <div className="modal-loading">
                            <Spinner loading={true} />
                            <p>Cargando horario...</p>
                        </div>
                    ) : (
                        <>
                            <h3>Horario de Atención</h3>
                            <p>Saludo biker, los pedidos se procesaran en los siguientes horarios, para la completa atención y asesoría del cliente:</p>
                            <ul>
                                {Object.entries(horario).map(([day, info]) => (
                                    info.is_open && (
                                        <li key={day}>
                                            {info.day_name}: <strong>{info.opening_time} - {info.closing_time}</strong>
                                        </li>
                                    )
                                ))}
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
                    <div className="text_cart">
                        <h2 className="title-cart">Mi Carrito</h2>
                        <span><Link to={'/tienda/todos-los-productos/'}>Ver mas productos</Link></span>
                    </div>
                    <div className='content-box_cart'>
                        <table className='table-box_cart'>
                            <thead>
                                <tr className='description-row'>
                                    <th>Productos Detallados</th>
                                    <th>Cantidad</th>
                                    <th>Total</th>
                                    <th><br /></th>
                                </tr>
                            </thead>
                            <tbody>
                                {cartItem.map(item => (
                                    <ItemCart
                                        key={item.id}
                                        item={item}
                                        setCartTotal={setCartTotal}
                                        cartItem={cartItem}
                                        setCartItem={setCartItem}
                                        updateCartCount={updateCartCount}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <SummaryBox cartTotal={cartTotal} bcv={vesRate} isOpen={isOpen} currentStatus={currentStatus} />
            </div>
        </section>
    );
};

export default CartPage;