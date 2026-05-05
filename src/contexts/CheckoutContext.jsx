// src/contexts/CheckoutContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const CheckoutContext = createContext();

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (!context) {
    throw new Error('useCheckout must be used within CheckoutProvider');
  }
  return context;
};

export const CheckoutProvider = ({ children }) => {
  // Datos del carrito (Paso 1)
  const [cartData, setCartData] = useState({
    items: [],
    totalUSD: 0,
    totalVES: 0,
    exchangeRate: 0,
    itemCount: 0,
    loading: true,
    cart_code: null
  });

  // Datos del cliente (Paso 2)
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

  // Cargar desde localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('checkout_cart');
    const savedCustomer = localStorage.getItem('checkout_customer');
    const savedStep = localStorage.getItem('checkout_step');

    if (savedCart) setCartData(JSON.parse(savedCart));
    if (savedCustomer) setCustomerData(JSON.parse(savedCustomer));
    if (savedStep) setCurrentStep(JSON.parse(savedStep));
  }, []);

  // Guardar en localStorage
  useEffect(() => {
    if (cartData.items.length > 0 || cartData.cart_code) {
      localStorage.setItem('checkout_cart', JSON.stringify(cartData));
    }
  }, [cartData]);

  useEffect(() => {
    if (customerData.nombre_carrito || customerData.telefono_carrito) {
      localStorage.setItem('checkout_customer', JSON.stringify(customerData));
    }
  }, [customerData]);

  useEffect(() => {
    localStorage.setItem('checkout_step', JSON.stringify(currentStep));
  }, [currentStep]);

  // Función para actualizar todo el carrito (llamada desde useCartData)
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

  // Actualizar un item específico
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

  // Eliminar un item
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

  const clearCheckoutData = () => {
    localStorage.removeItem('checkout_cart');
    localStorage.removeItem('checkout_customer');
    localStorage.removeItem('checkout_step');
    localStorage.removeItem('cart_code')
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
      clearCheckoutData, isCartEmpty
    }}>
      {children}
    </CheckoutContext.Provider>
  );
};