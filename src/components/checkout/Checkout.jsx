import './checkout.css';
import StepShop from '../ui/StepShop';
import useCartData from '../../hooks/useCartData';
import { useCheckout } from '../../contexts/CheckoutContext';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Spinner from '../ui/Spinner';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart_code, loading: cartLoading } = useCartData();
  const { customerData, setCustomerData, setCurrentStep, cartData } = useCheckout();
  const [isInitializing, setIsInitializing] = useState(true);

  const [rawFormData, setRawFormData] = useState({
    nombre_carrito: customerData.nombre_carrito || '',
    apellido_carrito: customerData.apellido_carrito || '',
    tipo_documento: customerData.cedula_carrito ? customerData.cedula_carrito.charAt(0) : 'V',
    numero_documento: customerData.cedula_carrito ? customerData.cedula_carrito.substring(1) : '',
    codigo_telefono: customerData.telefono_carrito ? customerData.telefono_carrito.substring(0, 4) : '0412',
    numero_telefono: customerData.telefono_carrito ? customerData.telefono_carrito.substring(4) : '',
    metodo_pago: customerData.metodo_pago || '',
    metodo_envio: customerData.metodo_envio || '',
    codigo_carrito: customerData.codigo_carrito || cart_code
  });
/*
  // JSON de validación: se muestra cada vez que cambian los datos
  useEffect(() => {
    if (!cartLoading && !isInitializing) {
      // Usamos directamente los totales del contexto (deberían estar correctos)
      const totalUSD = cartData.totalUSD;
      const totalVES = cartData.totalVES;
      const exchangeRate = cartData.exchangeRate;

      console.log('💰 Total USD:', totalUSD);
      console.log('💹 Tasa BCV:', exchangeRate);
      console.log('🇻🇪 Total VES (desde contexto):', totalVES);

      const jsonCompleto = {
        cliente: {
          nombre: rawFormData.nombre_carrito,
          apellido: rawFormData.apellido_carrito,
          cedula: `${rawFormData.tipo_documento}${rawFormData.numero_documento}`,
          telefono: `${rawFormData.codigo_telefono}${rawFormData.numero_telefono}`,
          metodo_pago: rawFormData.metodo_pago,
          metodo_envio: rawFormData.metodo_envio,
        },
        carrito: {
          items: cartData.items.map(item => ({
            nombre: item.producto?.nombre_producto,
            cantidad: item.cantidad,
            precio_unitario: item.producto?.precio,
            subtotal: item.total
          })),
          total_usd: totalUSD,
          total_bs: totalVES,
          tasa_bcv: exchangeRate
        }
      };

      console.log('📦 JSON COMPLETO:', jsonCompleto);
    }
  }, [rawFormData, cartData, cartLoading, isInitializing]);
*/ 
  // Inicialización y validación de carrito
  useEffect(() => {
    setCurrentStep(2);
    if (!cartLoading) {
      if (cartData.items.length === 0) {
        alert('No hay productos en tu carrito.');
        navigate('/carrito-compras');
      } else {
        setIsInitializing(false);
      }
    }
  }, [cartLoading, cartData.items.length, navigate, setCurrentStep]);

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
    // Validaciones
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
    setCurrentStep(3);
    navigate('/checkout-compras/resumen');
  };

  if (cartLoading || isInitializing) return <Spinner loading={true} />;
  if (cartData.items.length === 0) return null;

  return (
    <section className='section-checkout'>
      <div className="content-checkout">
        <StepShop paso={2} />
        <div className="div-form">
          <h2>Datos de Contacto</h2>
          <form onSubmit={handleSubmit} className='form-checkout'>
            {/* Nombres */}
            <div className="container-form_checkout box_name">
              <label htmlFor="nombre_checkout">Nombres:</label>
              <input type="text" name="nombre_carrito" id="nombre_checkout" onChange={handleChange} value={rawFormData.nombre_carrito} required />
            </div>
            {/* Apellidos */}
            <div className="container-form_checkout box_lastname">
              <label htmlFor="apellidos_checkout">Apellidos:</label>
              <input type="text" name="apellido_carrito" id="apellidos_checkout" onChange={handleChange} value={rawFormData.apellido_carrito} required />
            </div>
            {/* Cédula */}
            <div className="container-form_checkout box_CI">
              <label htmlFor="input-document">Documento de Identidad:</label>
              <div className='document-container'>
                <select name="tipo_documento" id="type-document" value={rawFormData.tipo_documento} onChange={handleChange}>
                  <option value="V">V</option><option value="J">J</option><option value="E">E</option><option value="P">P</option>
                </select>
                <input type="text" name="numero_documento" id="input-document" placeholder='xx.xxx.xxx' onChange={handleChange} value={rawFormData.numero_documento} required />
              </div>
            </div>
            {/* Teléfono */}
            <div className="container-form_checkout box_cell">
              <label htmlFor="input-number">Número celular:</label>
              <div className='cell-container'>
                <select name="codigo_telefono" id="type-number" value={rawFormData.codigo_telefono} onChange={handleChange}>
                  <option value="0412">0412</option><option value="0422">0422</option><option value="0414">0414</option>
                  <option value="0424">0424</option><option value="0416">0416</option><option value="0426">0426</option>
                </select>
                <input type="tel" name="numero_telefono" id="input-number" placeholder='xxx-xxxx' pattern="[0-9]{7}" required maxLength={7} onChange={handleChange} value={rawFormData.numero_telefono} />
              </div>
            </div>
            {/* Método de pago */}
            <div className="container-form_checkout box_paid">
              <label htmlFor="method-paid">Método de Pago:</label>
              <select name="metodo_pago" id="method-paid" onChange={handleChange} value={rawFormData.metodo_pago} required>
                <option value="">Seleccione un método</option>
                <option value="efectivo">Efectivo</option>
                <option value="pago_movil">Pago Móvil</option>
                <option value="binance">Binance</option>
                <option value="paypal">Paypal</option>
                <option value="zinli">Zinli</option>
                <option value="zelle">Zelle</option>
                <option value="punto_venta">Punto de venta (solo retiro en tienda)</option>
              </select>
            </div>
            {/* Método de envío */}
            <div className="container-form_checkout box_delivery">
              <label htmlFor="method-delivery">Método de Entrega:</label>
              <select name="metodo_envio" id="method-delivery" onChange={handleChange} value={rawFormData.metodo_envio} required>
                <option value="">Seleccione un método</option>
                <option value="delivery">Delivery</option>
                <option value="retiro">Retiro en tienda</option>
                <option value="coordinar">Coordinar con la tienda</option>
              </select>
            </div>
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