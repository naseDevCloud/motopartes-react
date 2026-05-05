import { useState, useEffect, useCallback } from "react";
import api from "../../endpoint/api";
import { useCheckout } from "../contexts/CheckoutContext";
import useVESPrice from "./useVESPrice";

const useCartData = () => {
  const { cartData, updateFullCart, updateCartItem, removeCartItem } = useCheckout();
  const { vesRate } = useVESPrice();

  const [loading, setLoading] = useState(cartData.loading);
  const [cartItem, setCartItem] = useState(cartData.items);
  const [cartTotal, setCartTotal] = useState(cartData.totalUSD);
  const cart_code = localStorage.getItem('cart_code');

  // 👇 FUNCIÓN PARA REFRESCAR EL CARRITO (AGREGAR ESTO)
  const refreshCart = useCallback(async () => {
    if (!cart_code || vesRate === 0) return;
    
    setLoading(true);
    try {
      const response = await api.get(`tienda/get_cart?cart_code=${cart_code}`);
      const items = response.data.items;
      const totalUSD = response.data.sum_total;
      const totalVES = totalUSD * vesRate;
      
      setCartItem(items);
      setCartTotal(totalUSD);
      updateFullCart(items, totalUSD, totalVES, vesRate, cart_code);
      
      return { success: true, items, totalUSD };
    } catch (error) {
      console.error('Error al refrescar carrito:', error);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  }, [cart_code, vesRate, updateFullCart]);

  useEffect(() => {
    // Si ya tenemos datos y la tasa no ha cambiado, usar contexto
    if (cartData.items.length > 0 && !cartData.loading && cartData.exchangeRate === vesRate) {
      setCartItem(cartData.items);
      setCartTotal(cartData.totalUSD);
      setLoading(false);
      return;
    }

    const fetchCartData = async () => {
    setLoading(true);
    try {
        const response = await api.get(`tienda/get_cart?cart_code=${cart_code}`);
        const items = response.data.items;
        const totalUSD = response.data.sum_total;
        const totalVES = totalUSD * vesRate;

        setCartItem(items);
        setCartTotal(totalUSD);
        setLoading(false);

        updateFullCart(items, totalUSD, totalVES, vesRate, cart_code);
    } catch (error) {
        setLoading(false);
        
        // Si el carrito no existe (404), limpiar datos
        if (error.response && error.response.status === 404) {
            console.log('Carrito procesado o no encontrado, limpiando...');
            setCartItem([]);
            setCartTotal(0);
            
            // Redirigir a la tienda si es necesario
            // window.location.href = '/tienda/todos-los-productos/';
        } else {
            console.error('Error fetching cart:', error.message);
        }
    }
};

    if (cart_code && vesRate > 0) {
      fetchCartData();
    } else {
      setLoading(false);
    }
  }, [cart_code, vesRate]);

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
    updateCartItem: handleUpdateCartItem,
    removeCartItem: handleRemoveCartItem,
    refreshCart  // 👈 EXPORTAR LA FUNCIÓN
  };
};

export default useCartData;