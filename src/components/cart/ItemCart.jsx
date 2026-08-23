import '../../styles/cart/itemCart.css'
import { MdDelete } from "react-icons/md";
import { useState, useCallback, useRef, useEffect } from 'react';
import { BASE_URL,URL_IMG } from '../../services/api';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useCheckout } from '../../contexts/CheckoutContext'; // Importar Context

const ItemCart = ({item, setCartTotal, cartItem, setCartItem, updateCartCount}) => {
    // Agregar Context
    const { updateCartItem: updateContextCartItem, removeCartItem: removeContextCartItem } = useCheckout();

    const [quantity, setQuantity] = useState(item.cantidad);
    const [loading, setLoading] = useState(false);
    const timeoutRef = useRef(null);

    // Obtener el precio unitario numérico
    const getPrecioUnitario = useCallback(() => {
        // Si el item tiene el precio directamente
        if (item.producto.precio && typeof item.producto.precio === 'number') {
            return item.producto.precio;
        }
        // Calcular desde el total y cantidad original
        if (item.total && item.cantidad) {
            return item.total / item.cantidad;
        }
        return 0;
    }, [item.producto.precio, item.total, item.cantidad]);

    const precioUnitario = getPrecioUnitario();

    const deleteCartItem = () => {
        let confirmDelete = window.confirm('¿Estas seguro de eliminarlo del carrito?')
        let itemId = { item_id: item.id }

        if (confirmDelete) {
            api.post('/delete_cartitem/', itemId)
                .then(res => {
                    console.log(res.data);
                    toast.info('El articulo fue eliminado correctamente')
                    
                    // Actualizar estados locales
                    setCartItem(cartItem.filter(caritem => caritem.id != item.id))
                    setCartTotal(cartItem.filter((itemcart) => itemcart.id != item.id).reduce((acc, curr) => acc + curr.total, 0))
                    updateCartCount(cartItem.filter((itemcart) => itemcart.id != item.id).reduce((acc, curr) => acc + curr.quantity, 0))
                    
                    // 🔄 Actualizar Context
                    removeContextCartItem(item.id);
                })
                .catch(err => console.log(err.message))
        }
    };

    const updateCartItem = useCallback((newQuantity) => {
        const newTotalProducto = precioUnitario * newQuantity;
        const itemData = { quantity: newQuantity, item_id: item.id };
        
        setLoading(true);
        
        api.patch('/update_quantity/', itemData)
            .then(res => {
                console.log('API actualizada:', res.data);
                
                // Actualizar el cartItem en el padre
                if (setCartItem) {
                    setCartItem(prevCart => {
                        const updatedCart = prevCart.map(cartItemTemp => 
                            cartItemTemp.id === item.id 
                                ? {
                                    ...cartItemTemp, 
                                    cantidad: newQuantity, 
                                    total: newTotalProducto
                                  }
                                : cartItemTemp
                        );
                        
                        // Recalcular el total general con los items actualizados
                        const totalGeneral = updatedCart.reduce((acc, curr) => acc + curr.total, 0);
                        setCartTotal(totalGeneral);
                        
                        return updatedCart;
                    });

                    toast.success('Se ha actualizado el producto correctamente.')
                }
                updateCartCount(cartItem.map((itemcart) => itemcart.id === item.id ? res.data.data : itemcart).reduce((acc, curr) => acc + curr.quantity, 0))
                
                // 🔄 Actualizar Context
                updateContextCartItem(item.id, newQuantity, newTotalProducto);
                
                setLoading(false);
            })
            .catch(err => {
                console.error('Error al actualizar:', err.message);
                // Revertir al valor original
                setQuantity(item.cantidad);
                setLoading(false);
                toast.error(`Error al actualizar ${err.message}`)
            });
    }, [item.id, item.cantidad, precioUnitario, setCartItem, setCartTotal, updateCartCount, cartItem, updateContextCartItem]);

    const handleChange = (e) => {
        let nuevoValor = parseInt(e.target.value) || 0;
        if (nuevoValor < 1) nuevoValor = 1;
        
        // Actualizar UI inmediatamente
        setQuantity(nuevoValor);
        
        // Actualizar el estado global inmediatamente (actualización optimista)
        if (setCartItem) {
            setCartItem(prevCart => {
                const updatedCart = prevCart.map(cartItemTemp => 
                    cartItemTemp.id === item.id 
                        ? {
                            ...cartItemTemp, 
                            cantidad: nuevoValor, 
                            total: precioUnitario * nuevoValor
                          }
                        : cartItemTemp
                );
                
                // Recalcular total general inmediatamente
                const nuevoTotalGeneral = updatedCart.reduce((acc, curr) => acc + curr.total, 0);
                setCartTotal(nuevoTotalGeneral);
                
                // 🔄 Actualizar Context de forma optimista
                updateContextCartItem(item.id, nuevoValor, precioUnitario * nuevoValor);
                
                return updatedCart;
            });
        }
        
        // Limpiar timeout anterior
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        
        // Enviar a la API después de que el usuario deje de escribir
        timeoutRef.current = setTimeout(() => {
            updateCartItem(nuevoValor);
        }, 800);
    };

    // Calcular el total actual del producto
    const currentTotal = (precioUnitario * quantity).toFixed(2);
    
    return (
        <>
            <tr className='row-item'>
                <td className='cell-flex'>
                    <div className="container-img_item">
                        <img src={`${URL_IMG}${item.producto.image_producto}`} alt="" />
                    </div>
                    <div className='container-info_item'>
                        <h5>{item.producto.nombre_producto}</h5>
                        {/* ✅ Mostrar si tiene descuento */}
                        {item.producto.tiene_descuento ? (
                            <div className="precios-carrito">
                                <span className="precio-original-carrito">
                                    ${parseFloat(item.producto.precio_producto).toFixed(2)}
                                </span>
                                <span className="precio-oferta-carrito">
                                    ${parseFloat(item.producto.precio_actual).toFixed(2)}
                                </span>
                            </div>
                        ) : (
                            <span>{item.producto.precio_formateado}</span>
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
                        disabled={loading}
                    />
                </td>  
                <td className='cell-total'>
                    {loading ? 'Actualizando..' : `$${currentTotal}`}
                </td>
                <td className='cell-action'>
                    <button className='option-action delete' onClick={deleteCartItem}><MdDelete/></button>
                </td>
            </tr>
        </>
    )
}

export default ItemCart;