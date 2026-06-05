// pages/CartPage.jsx

import './cartPage.css'
import { Link } from 'react-router-dom';
import SummaryBox from './SummaryBox'
import StepShop from '../ui/StepShop'
import ItemCart from './ItemCart'
import useCartData from '../../hooks/useCartData'
import useVESPrice from '../../hooks/useVESPrice'
import { useCheckout } from '../../contexts/CheckoutContext'
import { GoAlertFill } from "react-icons/go";
import Spinner from '../ui/Spinner';
import { useEffect } from 'react';

const CartPage = ({ updateCartCount }) => {
    const { setCurrentStep } = useCheckout();
    const { cartItem, setCartItem, cartTotal, setCartTotal, loading } = useCartData();
    const { vesRate } = useVESPrice();

    useEffect(() => {
        setCurrentStep(1);
    }, [setCurrentStep]);

    if (loading) return <Spinner loading={loading} />;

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
                <SummaryBox cartTotal={cartTotal} bcv={vesRate} />
            </div>
        </section>
    );
};

export default CartPage;