// pages/Checkout.jsx

import '../../styles/checkout/checkout.css';
import StepShop from '../ui/StepShop';
import useCartData from '../../hooks/useCartData';
import { useCheckout } from '../../contexts/CheckoutContext';
import { useAuth } from '../../contexts/AuthContext';
import { useStepValidation } from '../../hooks/useStepValidation';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Spinner from '../ui/Spinner';
import { sanitizeDisplayText } from '../../utils/sanitizeXSS';

// Convierte "V12345678" / "v-12.345.678" a { tipo: 'V', numero: '12345678' }
const parseCedula = (cedula) => {
  const clean = String(cedula || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();

  if (!clean) return { tipo: 'V', numero: '' };

  const tieneLetra = /^[VEJGP]/.test(clean);

  return {
    tipo: tieneLetra ? clean[0] : 'V',
    numero: tieneLetra ? clean.slice(1) : clean,
  };
};

// Convierte "+584141234567" / "0414-1234567" a { codigo: '0414', numero: '1234567' }
const parseTelefono = (telefono) => {
  let clean = String(telefono || '').replace(/[\s\-().]/g, '');

  if (clean.startsWith('+58')) clean = clean.slice(3);
  else if (clean.startsWith('58')) clean = clean.slice(2);

  if (clean.startsWith('0')) clean = clean.slice(1);

  clean = clean.replace(/\D/g, '');

  if (clean.length >= 10) {
    return { codigo: `0${clean.slice(0, 3)}`, numero: clean.slice(3) };
  }

  return { codigo: '0412', numero: clean };
};

const Checkout = () => {
  // ✅ Validar que puede estar en este paso (requiere carrito con items)
  useStepValidation(2);

  const navigate = useNavigate();
  const { cart_code, loading: cartLoading } = useCartData();
  const { customerData, setCustomerData, setCurrentStep, cartData } = useCheckout();
  const { user, isAuthenticated } = useAuth();
  const [isInitializing, setIsInitializing] = useState(true);

  // ✅ Con sesión de cliente: nombre, cédula y teléfono vienen del perfil y se bloquean
  const datosBloqueados = Boolean(
    isAuthenticated && !user?.is_staff && user?.cedula && user?.telefono
  );

  const [rawFormData, setRawFormData] = useState(() => {
    if (datosBloqueados) {
      const ced = parseCedula(user.cedula);
      const tel = parseTelefono(user.telefono);

      return {
        nombre_carrito: sanitizeDisplayText(user.first_name, 150),
        apellido_carrito: sanitizeDisplayText(user.last_name, 150),
        tipo_documento: ced.tipo,
        numero_documento: ced.numero,
        codigo_telefono: tel.codigo,
        numero_telefono: tel.numero,
        metodo_pago: customerData.metodo_pago || '',
        metodo_envio: customerData.metodo_envio || '',
        codigo_carrito: customerData.codigo_carrito || cart_code
      };
    }

    return {
      nombre_carrito: sanitizeDisplayText(customerData.nombre_carrito, 150),
      apellido_carrito: sanitizeDisplayText(customerData.apellido_carrito, 150),
      tipo_documento: customerData.cedula_carrito ? customerData.cedula_carrito.charAt(0) : 'V',
      numero_documento: customerData.cedula_carrito ? customerData.cedula_carrito.substring(1) : '',
      codigo_telefono: customerData.telefono_carrito ? customerData.telefono_carrito.substring(0, 4) : '0412',
      numero_telefono: customerData.telefono_carrito ? customerData.telefono_carrito.substring(4) : '',
      metodo_pago: customerData.metodo_pago || '',
      metodo_envio: customerData.metodo_envio || '',
      codigo_carrito: customerData.codigo_carrito || cart_code
    };
  });

  // Si la sesión se resuelve después del primer render, precargar el perfil
  useEffect(() => {
    if (!datosBloqueados) return;

    const ced = parseCedula(user.cedula);
    const tel = parseTelefono(user.telefono);

    setRawFormData(prev => ({
      ...prev,
      nombre_carrito: sanitizeDisplayText(user.first_name, 150),
      apellido_carrito: sanitizeDisplayText(user.last_name, 150),
      tipo_documento: ced.tipo,
      numero_documento: ced.numero,
      codigo_telefono: tel.codigo,
      numero_telefono: tel.numero,
    }));
  }, [datosBloqueados, user]);

  // Inicialización y validación de carrito
  useEffect(() => {
    setCurrentStep(2);
    if (!cartLoading) {
      if (cartData.items.length === 0) {
        navigate('/carrito-compras', { replace: true });
      } else {
        setIsInitializing(false);
      }
    }
  }, [cartLoading, cartData.items.length, navigate, setCurrentStep]);

  // Efecto para manejar la lógica de método de pago y envío
  useEffect(() => {
    if (rawFormData.metodo_pago === 'punto_venta') {
      setRawFormData(prev => ({
        ...prev,
        metodo_envio: 'retiro'
      }));
    }
  }, [rawFormData.metodo_pago]);

  // Combinar datos del formulario y guardar en customerData
  useEffect(() => {
    const combinedData = {
      nombre_carrito: rawFormData.nombre_carrito,
      apellido_carrito: rawFormData.apellido_carrito,
      cedula_carrito: `${rawFormData.tipo_documento}${rawFormData.numero_documento}`,
      telefono_carrito: `${rawFormData.codigo_telefono}${rawFormData.numero_telefono}`,
      metodo_pago: rawFormData.metodo_pago,
      metodo_envio: rawFormData.metodo_envio,
      codigo_carrito: rawFormData.codigo_carrito
    };
    setCustomerData(combinedData);
  }, [rawFormData, setCustomerData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setRawFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rawFormData.nombre_carrito || !rawFormData.apellido_carrito || !rawFormData.numero_documento ||
        !rawFormData.numero_telefono || !rawFormData.metodo_pago || !rawFormData.metodo_envio) {
      alert('Por favor completa todos los campos');
      return;
    }
    if (rawFormData.numero_telefono.length !== 7) {
      alert('El número de teléfono debe tener 7 dígitos');
      return;
    }
    if (rawFormData.numero_documento.length < 6) {
      alert('La cédula debe tener al menos 6 dígitos');
      return;
    }
    
    if (rawFormData.metodo_pago === 'punto_venta' && rawFormData.metodo_envio !== 'retiro') {
      alert('El método de pago "Punto de venta" solo permite "Retiro en tienda" como método de entrega');
      return;
    }
    
    setCurrentStep(3);
    navigate('/checkout-compras/resumen');
  };

  if (cartLoading || isInitializing) return <Spinner loading={true} />;
  if (cartData.items.length === 0) return null;

  const isDeliveryDisabled = rawFormData.metodo_pago === 'punto_venta';

  return (
    <section className='section-checkout'>
      <div className="content-checkout">
        <StepShop paso={2} />
        
        <div className="div-form">
          <header className="header-checkout">
            <span className="checkout-eyebrow">Paso 2</span>
            <h2>Datos de Contacto</h2>
          </header>

          {datosBloqueados && (
            <p className="checkout-locked-note">
              Tus datos personales se tomaron de tu cuenta y están bloqueados.{' '}
              <Link to="/mi-cuenta">Ver mi cuenta</Link>
            </p>
          )}
          
          <form onSubmit={handleSubmit} className='form-checkout'>
            {/* Nombres */}
            <div className="container-form_checkout box_name">
              <label htmlFor="nombre_checkout">Nombres</label>
              <input
                type="text"
                name="nombre_carrito"
                id="nombre_checkout"
                onChange={handleChange}
                value={rawFormData.nombre_carrito}
                placeholder="Ej. Juan"
                readOnly={datosBloqueados}
                autoComplete="given-name"
                maxLength={150}
                required
              />
            </div>
            {/* Apellidos */}
            <div className="container-form_checkout box_lastname">
              <label htmlFor="apellidos_checkout">Apellidos</label>
              <input
                type="text"
                name="apellido_carrito"
                id="apellidos_checkout"
                onChange={handleChange}
                value={rawFormData.apellido_carrito}
                placeholder="Ej. Pérez"
                readOnly={datosBloqueados}
                autoComplete="family-name"
                maxLength={150}
                required
              />
            </div>
            {/* Cédula */}
            <div className="container-form_checkout box_CI">
              <label htmlFor="input-document">Documento de Identidad</label>
              <div className='document-container'>
                <select
                  name="tipo_documento"
                  id="type-document"
                  value={rawFormData.tipo_documento}
                  onChange={handleChange}
                  disabled={datosBloqueados}
                >
                  <option value="V">V</option><option value="J">J</option><option value="E">E</option><option value="P">P</option>
                </select>
                <input
                  type="text"
                  name="numero_documento"
                  id="input-document"
                  placeholder='Ej. 12345678'
                  onChange={handleChange}
                  value={rawFormData.numero_documento}
                  readOnly={datosBloqueados}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={10}
                  required
                />
              </div>
            </div>
            {/* Teléfono */}
            <div className="container-form_checkout box_cell">
              <label htmlFor="input-number">Número celular</label>
              <div className='cell-container'>
                <select
                  name="codigo_telefono"
                  id="type-number"
                  value={rawFormData.codigo_telefono}
                  onChange={handleChange}
                  disabled={datosBloqueados}
                >
                  <option value="0412">0412</option><option value="0422">0422</option><option value="0414">0414</option>
                  <option value="0424">0424</option><option value="0416">0416</option><option value="0426">0426</option>
                </select>
                <input
                  type="tel"
                  name="numero_telefono"
                  id="input-number"
                  placeholder='Ej. 1234567'
                  pattern="[0-9]{7}"
                  required
                  maxLength={7}
                  onChange={handleChange}
                  value={rawFormData.numero_telefono}
                  readOnly={datosBloqueados}
                  inputMode="numeric"
                  autoComplete="tel-national"
                />
              </div>
            </div>
            {/* Método de pago */}
            <div className="container-form_checkout box_paid">
              <label htmlFor="method-paid">Método de Pago</label>
              <select name="metodo_pago" id="method-paid" onChange={handleChange} value={rawFormData.metodo_pago} required>
                <option value="">Seleccione un método</option>
                <option value="efectivo">Efectivo</option>
                <option value="pago_movil">Pago Móvil</option>
                <option value="binance">Binance</option>
                <option value="paypal">Paypal</option>
                <option value="punto_venta">Punto de venta (solo retiro)</option>
              </select>
            </div>
            {/* Método de envío */}
            <div className="container-form_checkout box_delivery">
              <label htmlFor="method-delivery">Método de Entrega</label>
              <select 
                name="metodo_envio" 
                id="method-delivery" 
                onChange={handleChange} 
                value={rawFormData.metodo_envio} 
                required
                disabled={isDeliveryDisabled}
              >
                <option value="">Seleccione un método</option>
                <option value="delivery">Delivery</option>
                <option value="retiro">Retiro en tienda</option>
                <option value="coordinar">Coordinar con la tienda</option>
              </select>
            </div>
            
            {isDeliveryDisabled && (
              <p className='texto_informativo-retiro'>
                * Método de entrega fijado a "Retiro en tienda" para pago con punto de venta *
              </p>
            )}
            
            <div className="container-form_checkout box_submit">
              <button type="submit">Continuar al Resumen →</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Checkout;
