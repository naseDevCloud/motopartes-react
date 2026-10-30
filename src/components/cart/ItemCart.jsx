// src/components/cart/ItemCart.jsx

import '../../styles/cart/itemCart.css';
import { MdDelete } from "react-icons/md";
import { FaMoneyBillWave } from "react-icons/fa";
import { useState, useCallback, useRef, useEffect } from 'react';
import { getImageUrl } from '../../services/api';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useCheckout } from '../../contexts/CheckoutContext';

const ItemCart = ({ item, setCartTotal, cartItem, setCartItem, updateCartCount, refreshCart }) => {
    const { updateCartItem: updateContextCartItem, removeCartItem: removeContextCartItem } = useCheckout();

    // ✅ CAMBIO CLAVE: quantity como string
    const [quantity, setQuantity] = useState(item.cantidad.toString());
    const [loading, setLoading] = useState(false);
    const [tipoPrecio, setTipoPrecio] = useState(item.tipo_precio_elegido || 'normal');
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
    const opciones = producto.opciones_precio || [];
    const requiereSeleccion = producto.requiere_seleccion || false;

    const deleteCartItem = () => {
        if (!window.confirm('¿Estás seguro de eliminarlo del carrito?')) return;

        api.post('/delete_cartitem/', { item_id: item.id })
            .then(res => {
                toast.info('El artículo fue eliminado correctamente');
                setCartItem(cartItem.filter(c => c.id !== item.id));
                setCartTotal(cartItem.filter(c => c.id !== item.id).reduce((acc, curr) => acc + (curr.total || 0), 0));
                updateCartCount(cartItem.filter(c => c.id !== item.id).reduce((acc, curr) => acc + (curr.quantity || 0), 0));
                removeContextCartItem(item.id);
            })
            .catch(err => console.log(err.message));
    };

    const cambiarTipoPrecio = async (nuevoTipo) => {
        try {
            setLoading(true);
            await api.patch('/update_item_precio/', {
                item_id: item.id,
                tipo_precio_elegido: nuevoTipo,
            });

            setTipoPrecio(nuevoTipo);

            if (refreshCart) {
                await refreshCart();
            }

            toast.success('Precio actualizado correctamente');
        } catch (err) {
            toast.error(`Error: ${err.message}`);
            setTipoPrecio(item.tipo_precio_elegido);
        } finally {
            setLoading(false);
        }
    };

    const updateCartItemBackend = useCallback((newQuantityNumber) => {
        const newTotalProducto = precioUnitario * newQuantityNumber;

        setLoading(true);
        api.patch('/update_quantity/', { quantity: newQuantityNumber, item_id: item.id })
            .then(res => {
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
                toast.error(`Error: ${err.message}`);
            });
    }, [item.id, item.cantidad, precioUnitario, setCartItem, setCartTotal, updateContextCartItem]);

    const handleChange = (e) => {
        const valorTexto = e.target.value;
        setQuantity(valorTexto); // ✅ Guardamos el string (puede ser vacío)

        const valorNumero = parseInt(valorTexto);
        
        // Si es un número válido, actualizamos los totales locales de inmediato
        if (!isNaN(valorNumero) && valorNumero >= 1) {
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

        // Debounce para el backend
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            // Si está vacío o es menor a 1, forzamos a 1 antes de enviar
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
                    <img src={getImageUrl(producto.image_producto)} alt={producto.nombre} />
                </div>
                <div className='container-info_item'>
                    <h5>{producto.nombre_producto || 'Producto'}</h5>

                    {requiereSeleccion && opciones.length > 1 ? (
                        <div className="selector-precio-item">
                            {opciones.map(opcion => (
                                <label key={opcion.tipo} className="opcion-precio-mini">
                                    <input
                                        type="radio"
                                        name={`tipo_precio_${item.id}`}
                                        value={opcion.tipo}
                                        checked={tipoPrecio === opcion.tipo}
                                        onChange={(e) => cambiarTipoPrecio(e.target.value)}
                                        disabled={loading}
                                    />
                                    <span>
                                        {opcion.label}: USD ${opcion.precio.toFixed(2)}
                                        {opcion.requiere_efectivo && (
                                            <span className="badge-efectivo-mini">
                                                <FaMoneyBillWave /> Efectivo
                                            </span>
                                        )}
                                    </span>
                                </label>
                            ))}
                        </div>
                    ) : (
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
                    )}
                </div>
            </td>
            <td className='cell-quantity'>
                <input
                    type="number"
                    min={1}
                    className='input-value'
                    value={quantity}
                    onChange={handleChange}
                    // ✅ Al salir, si quedó vacío, forzamos "1" visualmente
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