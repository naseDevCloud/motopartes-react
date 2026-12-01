// src/hooks/useCartData.js
import { useState, useEffect, useCallback, useRef } from "react";
import api from '../services/api';
import { useCheckout } from "../contexts/CheckoutContext";
import useVESPrice from "./useVESPrice";
import { toast } from 'react-toastify';

const useCartData = () => {
  const { updateFullCart, updateCartItem, removeCartItem } = useCheckout();
  const { vesRate } = useVESPrice();

  const [loading, setLoading] = useState(false);
  const [cartItem, setCartItem] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const cart_code = localStorage.getItem('cart_code');

  // ✅ Usamos una referencia para evitar que la función cambie en cada render
  const fetchCartDataRef = useRef(null);

  fetchCartDataRef.current = async () => {
    // El carrito se carga aunque no haya tasa: los productos y el total en USD
    // no dependen de ella. Si falta la tasa, los componentes bloquean el pago.
    if (!cart_code) return;

    setLoading(true);
    try {
      const response = await api.get(`/get_cart/?cart_code=${cart_code}`);
      const items = response.data.items;
      const totalUSD = response.data.sum_total;
      const tasa = vesRate === null ? null : Number(vesRate);
      const totalVES = tasa ? totalUSD * tasa : null;

      // Sanitizamos los datos para el componente
      const sanitizedItems = items.map(item => ({
          id: item.id,
          cantidad: item.cantidad,
          total: item.total,
          precio_unitario: item.precio_unitario,
          tipo_precio_elegido: item.tipo_precio_elegido,
          variante_elegida: item.variante_elegida,
          producto: {
              id: item.producto?.id,
              nombre_producto: item.producto?.nombre_producto,
              precio_producto: item.producto?.precio_producto,
              precio_actual: item.producto?.precio_actual,
              image_producto: item.producto?.image_producto,
              slug_producto: item.producto?.slug_producto,
              publicado_producto: item.producto?.publicado_producto,
              categoria_id: item.producto?.categoria_id,
              categoria_nombre: item.producto?.categoria_nombre,
              variantes: item.producto?.variantes || [],
              opciones_precio: item.producto?.opciones_precio || [],
              requiere_seleccion: item.producto?.requiere_seleccion || false,
              tiene_oferta: item.producto?.tiene_oferta || false,
          },
          disponible: item.disponible,
      }));

      setCartItem(sanitizedItems);
      setCartTotal(totalUSD);

      if (response.data.productos_removidos && response.data.productos_removidos.length > 0) {
        const cantidad = response.data.productos_removidos.length;
        const nombres = response.data.productos_removidos.map(p => p.nombre).join(', ');
        toast.warning(`Se removió ${cantidad} producto(s): ${nombres}`, { autoClose: 6000, pauseOnHover: true });
      }

      updateFullCart(items, totalUSD, totalVES, tasa, cart_code);
    } catch (error) {
      console.error('Error al cargar el carrito:', error.message);
    } finally {
      setLoading(false);
    }
  };

  // useEffect para cargar el carrito
  useEffect(() => {
    if (cart_code) {
      fetchCartDataRef.current();
    }
  }, [cart_code]); // No incluimos fetchCartDataRef porque es una ref estable

  // useEffect para escuchar el evento de producto actualizado
  useEffect(() => {
    const handleProductoActualizado = (event) => {
      const { publicado } = event.detail || {};
      if (!publicado) fetchCartDataRef.current();
    };
    window.addEventListener('producto-actualizado', handleProductoActualizado);
    return () => window.removeEventListener('producto-actualizado', handleProductoActualizado);
  }, []); // Sin dependencias para que no se re-suscriba

  const refreshCart = useCallback(() => {
    fetchCartDataRef.current();
  }, []); // Función estable

  const handleUpdateCartItem = (itemId, newQuantity, newTotal) => {
    updateCartItem(itemId, newQuantity, newTotal);
    setCartItem(prev => {
      const updated = prev.map(item =>
        item.id === itemId ? { ...item, cantidad: newQuantity, total: newTotal } : item
      );
      const newTotalUSD = updated.reduce((sum, item) => sum + item.total, 0);
      setCartTotal(newTotalUSD);
      return updated;
    });
  };

  const handleRemoveCartItem = (itemId) => {
    removeCartItem(itemId);
    setCartItem(prev => {
      const updated = prev.filter(item => item.id !== itemId);
      const newTotalUSD = updated.reduce((sum, item) => sum + item.total, 0);
      setCartTotal(newTotalUSD);
      return updated;
    });
  };

  return {
    cartItem,
    setCartItem,
    cartTotal,
    setCartTotal,
    loading,
    cart_code,
    refreshCart,
    updateCartItem: handleUpdateCartItem,
    removeCartItem: handleRemoveCartItem
  };
};

export default useCartData;