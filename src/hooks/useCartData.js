// hooks/useCartData.js

import { useState, useEffect, useCallback } from "react";
import api from "../../endpoint/api";
import { useCheckout } from "../contexts/CheckoutContext";
import useVESPrice from "./useVESPrice";
import { toast } from 'react-toastify';

const useCartData = () => {
  const { cartData, updateFullCart, updateCartItem, removeCartItem } = useCheckout();
  const { vesRate } = useVESPrice();

  const [loading, setLoading] = useState(false);
  const [cartItem, setCartItem] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const cart_code = localStorage.getItem('cart_code');

  const fetchCartData = useCallback(async () => {
    if (!cart_code || vesRate <= 0) {
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.get(`tienda/get_cart?cart_code=${cart_code}`);
      const items = response.data.items;
      const totalUSD = response.data.sum_total;
      const totalVES = totalUSD * vesRate;

      // ✅ Sanitizar items antes de guardar en estado/contexto
      const sanitizedItems = items.map(item => ({
          id: item.id,
          cantidad: item.cantidad,
          total: item.total,
          producto: {
              id: item.producto?.id,
              nombre_producto: item.producto?.nombre_producto,
              precio_producto: item.producto?.precio_producto,
              image_producto: item.producto?.image_producto,
              slug_producto: item.producto?.slug_producto,
              publicado_producto: item.producto?.publicado_producto,
              categoria_id: item.producto?.categoria_id,
              categoria_nombre: item.producto?.categoria_nombre,
          },
          disponible: item.disponible,
      }));

      setCartItem(sanitizedItems);
      setCartTotal(totalUSD);

      if (response.data.productos_removidos && response.data.productos_removidos.length > 0) {
        const cantidad = response.data.productos_removidos.length;
        const nombres = response.data.productos_removidos.map(p => p.nombre).join(', ');
        toast.warning(
          `Se removió ${cantidad} producto(s): ${nombres}`,
          { autoClose: 6000, pauseOnHover: true }
        );
      }

      updateFullCart(items, totalUSD, totalVES, vesRate, cart_code);
    } catch (error) {
      console.error('Error al cargar el carrito:', error.message);
    } finally {
      setLoading(false);
    }
  }, [cart_code, vesRate, updateFullCart]);

  // ✅ Cargar siempre que cambie cart_code o vesRate
  useEffect(() => {
    if (cart_code && vesRate > 0) {
      fetchCartData();
    }
  }, [cart_code, vesRate]); // Se ejecuta cuando cambia el código o la tasa

  // ✅ Escuchar evento de producto ocultado
  useEffect(() => {
    const handleProductoActualizado = (event) => {
      const { publicado } = event.detail || {};
      if (!publicado) {
        fetchCartData();
      }
    };

    window.addEventListener('producto-actualizado', handleProductoActualizado);
    return () => {
      window.removeEventListener('producto-actualizado', handleProductoActualizado);
    };
  }, [fetchCartData]);

  const refreshCart = useCallback(() => {
    fetchCartData();
  }, [fetchCartData]);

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