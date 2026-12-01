// src/components/cart/ItemCart.jsx

import '../../styles/cart/itemCart.css';
import { MdDelete } from "react-icons/md";
import { useState, useCallback, useRef, useEffect } from 'react';
import { getImageUrl, URL_IMG } from '../../services/api';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useCheckout } from '../../contexts/CheckoutContext';

const ItemCart = ({ item, setCartTotal, cartItem, setCartItem, updateCartCount, refreshCart, cartCode }) => {
    const { updateCartItem: updateContextCartItem, removeCartItem: removeContextCartItem } = useCheckout();

    const [quantity, setQuantity] = useState(item.cantidad.toString());
    const [loading, setLoading] = useState(false);
    const timeoutRef = useRef(null);

    // Sincronizar si el item cambia desde afuera
    useEffect(() => {
        setQuantity(item.cantidad.toString());
    }, [item.cantidad]);

    const getPrecioUnitario = () => {
        if (item.precio_unitario !== undefined && item.precio_unitario !== null) {
            const precio = parseFloat(item.precio_unitario);
            if (!isNaN(precio)) return precio;
        }
        if (item.producto?.precio_actual !== undefined) {
            const precio = parseFloat(item.producto.precio_actual);
            if (!isNaN(precio)) return precio;
        }
        if (item.producto?.precio_formateado) {
            const precio = parseFloat(item.producto.precio_formateado.replace('$', ''));
            if (!isNaN(precio)) return precio;
        }
        if (item.total && item.cantidad) {
            const precio = parseFloat(item.total) / parseInt(item.cantidad);
            if (!isNaN(precio)) return precio;
        }
        return 0;
    };

    const precioUnitario = getPrecioUnitario();
    const producto = item.producto || {};

    // ✅ BÚSQUEDA DE IMAGEN DE LA VARIANTE (Lo único nuevo)
    const getImagenAMostrar = () => {
        if (item.variante_elegida && producto.variantes && producto.variantes.length > 0) {
            const varianteBuscada = item.variante_elegida.trim().toLowerCase();
            const varianteEncontrada = producto.variantes.find(
                v => v.nombre_variante && v.nombre_variante.trim().toLowerCase() === varianteBuscada
            );

            if (varianteEncontrada && varianteEncontrada.imagen) {
                const imgUrl = varianteEncontrada.imagen;
                return imgUrl.startsWith('http') ? imgUrl : `${URL_IMG}${imgUrl}`;
            }
        }
        return getImageUrl(producto.image_producto);
    };

    const deleteCartItem = () => {
        if (!window.confirm('¿Estás seguro de eliminarlo del carrito?')) return;

        api.post('/delete_cartitem/', { item_id: item.id, cart_code: cartCode })
            .then(() => {
                toast.info('El artículo fue eliminado correctamente');
                setCartItem(cartItem.filter(c => c.id !== item.id));
                setCartTotal(cartItem.filter(c => c.id !== item.id).reduce((acc, curr) => acc + (curr.total || 0), 0));
                updateCartCount(cartItem.filter(c => c.id !== item.id).reduce((acc, curr) => acc + (curr.quantity || 0), 0));
                removeContextCartItem(item.id);
            })
            .catch(err => {
                toast.error(
                    err?.response?.data?.error
                    || 'No se pudo eliminar el artículo. Recarga la página.',
                );
            });
    };

    const updateCartItemBackend = useCallback((newQuantityNumber) => {
        const newTotalProducto = precioUnitario * newQuantityNumber;

        setLoading(true);
        api.patch('/update_quantity/', { quantity: newQuantityNumber, item_id: item.id, cart_code: cartCode })
            .then(() => {
                if (setCartItem) {
                    setCartItem(prevCart => {
                        const updatedCart = prevCart.map(c =>
                            c.id === item.id
                                ? { ...c, cantidad: newQuantityNumber, total: newTotalProducto }
                                : c
                        );
                        setCartTotal(updatedCart.reduce((acc, curr) => acc + (curr.total || 0), 0));
                        return updatedCart;
                    });
                    toast.success('Cantidad actualizada');
                }
                updateContextCartItem(item.id, newQuantityNumber, newTotalProducto);
                setLoading(false);
            })
            .catch(err => {
                setQuantity(item.cantidad.toString());
                setLoading(false);
                toast.error(
                    err?.response?.data?.error
                    || 'No se pudo actualizar la cantidad. Recarga la página.',
                );
            });
    }, [item.id, item.cantidad, precioUnitario, setCartItem, setCartTotal, updateContextCartItem, cartCode]);

    const handleChange = (e) => {
        const valorTexto = e.target.value;
        const valorParseado = parseInt(valorTexto, 10);
        const valorNumero = Number.isNaN(valorParseado) ? 1 : Math.min(valorParseado, 99);

        // El input nunca muestra por encima del tope del backend (99).
        setQuantity(valorParseado > 99 ? '99' : valorTexto);

        if (valorNumero >= 1) {
            if (setCartItem) {
                setCartItem(prevCart => {
                    const updatedCart = prevCart.map(c =>
                        c.id === item.id
                            ? { ...c, cantidad: valorNumero, total: precioUnitario * valorNumero }
                            : c
                    );
                    setCartTotal(updatedCart.reduce((acc, curr) => acc + (curr.total || 0), 0));
                    updateContextCartItem(item.id, valorNumero, precioUnitario * valorNumero);
                    return updatedCart;
                });
            }
        }

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            if (valorTexto === '' || valorNumero < 1) {
                setQuantity("1");
                updateCartItemBackend(1);
            } else {
                updateCartItemBackend(valorNumero);
            }
        }, 800);
    };

    const currentTotal = (precioUnitario * (parseInt(quantity) || 0)).toFixed(2);

    return (
        <tr className='row-item'>
            <td className='cell-flex'>
                <div className="container-img_item">
                    {/* ✅ Se usa la nueva función para la imagen */}
                    <img
                        src={getImagenAMostrar()}
                        alt={producto.nombre_producto}
                        loading="lazy"
                        decoding="async"
                    />
                </div>
                <div className='container-info_item'>
                    <h5>{producto.nombre_producto || 'Producto'}</h5>

                    {/* ✅ Se muestra la variante, pero SIN el selector de precios */}
                    {item.variante_elegida && (
                        <span style={{ fontSize: '0.85rem', color: '#ff4949', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>
                            Color/Modelo: {item.variante_elegida}
                        </span>
                    )}

                    <div className="precios-carrito">
                        {producto.tiene_oferta && parseFloat(producto.precio_producto) !== precioUnitario && (
                            <span className="precio-original-carrito">
                                USD ${parseFloat(producto.precio_producto).toFixed(2)}
                            </span>
                        )}
                        <span className="precio-oferta-carrito">
                            USD ${precioUnitario.toFixed(2)}
                        </span>
                    </div>
                </div>
            </td>
            <td className='cell-quantity'>
                <input
                    type="number"
                    min={1}
                    max={99}
                    step={1}
                    className='input-value'
                    value={quantity}
                    onChange={handleChange}
                    onBlur={() => {
                        if (quantity === '' || parseInt(quantity) < 1) {
                            setQuantity("1");
                        }
                    }}
                    disabled={loading}
                />
            </td>
            <td className='cell-total'>
                {loading ? 'Actualizando..' : `$${currentTotal}`}
            </td>
            <td className='cell-action'>
                <button className='option-action delete' onClick={deleteCartItem}>
                    <MdDelete />
                </button>
            </td>
        </tr>
    );
};

export default ItemCart;