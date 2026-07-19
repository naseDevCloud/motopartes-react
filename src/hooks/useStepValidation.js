// hooks/useStepValidation.js

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCheckout } from '../contexts/CheckoutContext';

export const useStepValidation = (requiredStep) => {
    const navigate = useNavigate();
    const { cartData, customerData, setCurrentStep, isCheckoutComplete } = useCheckout();
    const hasValidated = useRef(false); // ✅ Evitar múltiples redirecciones

    useEffect(() => {
        // ✅ Si el checkout ya se completó, NO validar ni redirigir
        if (isCheckoutComplete) return;
        
        // Evitar validar múltiples veces
        if (hasValidated.current) return;
        
        const stepRoutes = {
            1: '/carrito-compras',
            2: '/checkout-compras',
            3: '/checkout-compras/resumen',
        };

        setCurrentStep(requiredStep);

        let shouldRedirect = false;
        let redirectTo = '';

        switch (requiredStep) {
            case 1:
                break;

            case 2:
                if (!cartData.items || cartData.items.length === 0 || cartData.totalUSD <= 0) {
                    shouldRedirect = true;
                    redirectTo = stepRoutes[1];
                }
                break;

            case 3:
                if (!cartData.items || cartData.items.length === 0 || cartData.totalUSD <= 0) {
                    shouldRedirect = true;
                    redirectTo = stepRoutes[1];
                } else if (!customerData.nombre_carrito || 
                           !customerData.cedula_carrito || 
                           !customerData.telefono_carrito ||
                           !customerData.metodo_pago ||
                           !customerData.metodo_envio) {
                    shouldRedirect = true;
                    redirectTo = stepRoutes[2];
                }
                break;

            default:
                shouldRedirect = true;
                redirectTo = stepRoutes[1];
                break;
        }

        if (shouldRedirect) {
            hasValidated.current = true;
            navigate(redirectTo, { replace: true });
        }
    }, [requiredStep, cartData.items.length, cartData.totalUSD, customerData, navigate, setCurrentStep, isCheckoutComplete]);
};