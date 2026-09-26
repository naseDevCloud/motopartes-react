// pages/CartPage.jsx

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
import { useEffect, useRef } from 'react';

const CartPage = ({ updateCartCount }) => {
    // ✅ Validar que puede estar en este paso
    useStepValidation(1);
    
    const { setCurrentStep } = useCheckout();
    const { cartItem, setCartItem, cartTotal, setCartTotal, loading } = useCartData();
    const { vesRate } = useVESPrice();
    const { isOpen, currentStatus, schedule } = useStoreSchedule();
    const dialogRef = useRef(null);
    const horario = schedule?.days || {};

   

    useEffect(() => {
        if(cartItem.length >= 1){
            setCurrentStep(1);
        }
        
        

        
        if (dialogRef.current && cartItem.length >= 1) {
            dialogRef.current.showModal();
        }
    }, [setCurrentStep, cartItem.length]);

    const closeDialog = () => {
        if (dialogRef.current) {
            dialogRef.current.close();
        }
    };


    if (loading) return(

        <section className='section-cart_shop'>
            <Spinner loading={loading} />
        </section>
    );
    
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
                    <h3>Horario de Atención</h3>
                    <p>Saludo biker, los pedidos se procesaran en los siguientes horarios, para la completa atención y asesoria del cliente:</p>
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