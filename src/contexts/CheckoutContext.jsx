// contexts/CheckoutContext.jsx

import { createContext, useContext, useState, useEffect } from 'react';
import { sanitizeCartForStorage, sanitizeCustomerForStorage} from '../utils/sanatizeStorage';

const CheckoutContext = createContext();

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (!context) {
    throw new Error('useCheckout must be used within CheckoutProvider');
  }
  return context;
};

export const CheckoutProvider = ({ children }) => {
  const [cartData, setCartData] = useState({
    items: [],
    totalUSD: 0,
    totalVES: 0,
    exchangeRate: 0,
    itemCount: 0,
    loading: true,
    cart_code: null
  });

  const [customerData, setCustomerData] = useState({
    nombre_carrito: '',
    apellido_carrito: '',
    telefono_carrito: '',
    cedula_carrito: '',
    metodo_pago: '',
    metodo_envio: '',
    codigo_carrito: ''
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [isCheckoutComplete, setIsCheckoutComplete] = useState(false); // ✅ Nuevo

  // Cargar desde localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('checkout_cart');
    const savedCustomer = localStorage.getItem('checkout_customer');
    const savedStep = localStorage.getItem('checkout_step');

    if (savedCart) {
      try {
        setCartData(JSON.parse(savedCart));
      } catch (e) {
        console.error('Error al cargar carrito:', e);
      }
    }
    if (savedCustomer) {
      try {
        setCustomerData(JSON.parse(savedCustomer));
      } catch (e) {
        console.error('Error al cargar cliente:', e);
      }
    }
    if (savedStep) {
      try {
        setCurrentStep(JSON.parse(savedStep));
      } catch (e) {
        console.error('Error al cargar paso:', e);
      }
    }
  }, []);

  // ✅ Guardar en localStorage - SIEMPRE SANITIZADO
  useEffect(() => {
    if (cartData.items && cartData.items.length > 0 && !isCheckoutComplete) {
      const sanitized = sanitizeCartForStorage(cartData);
      localStorage.setItem('checkout_cart', JSON.stringify(sanitized));
    }
  }, [cartData, isCheckoutComplete]);

  useEffect(() => {
    if ((customerData.nombre_carrito || customerData.telefono_carrito) && !isCheckoutComplete) {
      const sanitized = sanitizeCustomerForStorage(customerData);
      localStorage.setItem('checkout_customer', JSON.stringify(sanitized));
    }
  }, [customerData, isCheckoutComplete]);

  useEffect(() => {
    if (!isCheckoutComplete) {
      localStorage.setItem('checkout_step', JSON.stringify(currentStep));
    }
  }, [currentStep, isCheckoutComplete]);

  const canAccessStep = (step) => {
    switch (step) {
      case 1:
        return true;
      case 2:
        return cartData.items && cartData.items.length > 0 && cartData.totalUSD > 0;
      case 3:
        return (
          cartData.items && cartData.items.length > 0 && 
          cartData.totalUSD > 0 &&
          customerData.nombre_carrito &&
          customerData.cedula_carrito &&
          customerData.telefono_carrito &&
          customerData.metodo_pago &&
          customerData.metodo_envio
        );
      default:
        return false;
    }
  };

  const getValidCurrentStep = () => {
    if (canAccessStep(3)) return 3;
    if (canAccessStep(2)) return 2;
    return 1;
  };

  const updateFullCart = (items, totalUSD, totalVES, exchangeRate, cart_code) => {
    setCartData({
      items: items,
      totalUSD: totalUSD,
      totalVES: totalVES,
      exchangeRate: exchangeRate,
      itemCount: items.reduce((sum, item) => sum + item.cantidad, 0),
      loading: false,
      cart_code: cart_code
    });
  };

  const updateCartItem = (itemId, newQuantity, newTotal) => {
    setCartData(prev => {
      const updatedItems = prev.items.map(item =>
        item.id === itemId ? { ...item, cantidad: newQuantity, total: newTotal } : item
      );
      const newTotalUSD = updatedItems.reduce((sum, i) => sum + i.total, 0);
      const newTotalVES = newTotalUSD * prev.exchangeRate;
      return {
        ...prev,
        items: updatedItems,
        totalUSD: newTotalUSD,
        totalVES: newTotalVES,
        itemCount: updatedItems.reduce((sum, i) => sum + i.cantidad, 0)
      };
    });
  };

  const removeCartItem = (itemId) => {
    setCartData(prev => {
      const updatedItems = prev.items.filter(item => item.id !== itemId);
      const newTotalUSD = updatedItems.reduce((sum, i) => sum + i.total, 0);
      const newTotalVES = newTotalUSD * prev.exchangeRate;
      return {
        ...prev,
        items: updatedItems,
        totalUSD: newTotalUSD,
        totalVES: newTotalVES,
        itemCount: updatedItems.reduce((sum, i) => sum + i.cantidad, 0)
      };
    });
  };

  // ✅ clearCheckoutData - Marca como completo para evitar redirección
  const clearCheckoutData = () => {
    setIsCheckoutComplete(true); // ← IMPORTANTE: Evita que el useStepValidation redirija
    localStorage.removeItem('cart_code');
    localStorage.removeItem('checkout_cart');
    localStorage.removeItem('checkout_customer');
    localStorage.removeItem('checkout_step');
    setCartData({
      items: [],
      totalUSD: 0,
      totalVES: 0,
      exchangeRate: 0,
      itemCount: 0,
      loading: true,
      cart_code: null
    });
    setCustomerData({
      nombre_carrito: '',
      apellido_carrito: '',
      telefono_carrito: '',
      cedula_carrito: '',
      metodo_pago: '',
      metodo_envio: '',
      codigo_carrito: ''
    });
    setCurrentStep(1);
  };

  const isCartEmpty = () => cartData.items.length === 0;

  return (
    <CheckoutContext.Provider value={{
      cartData, setCartData,
      customerData, setCustomerData,
      currentStep, setCurrentStep,
      updateFullCart, updateCartItem, removeCartItem,
      clearCheckoutData, isCartEmpty,
      canAccessStep,
      getValidCurrentStep,
      isCheckoutComplete, // ✅ Expuesto para que el hook lo use
    }}>
      {children}
    </CheckoutContext.Provider>
  );
};