// pages/Resumen.jsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import { useCheckout } from '../../contexts/CheckoutContext';
import { useStepValidation } from '../../hooks/useStepValidation';
import useVESPrice from '../../hooks/useVESPrice';
import StepShop from '../ui/StepShop';
import Spinner from '../ui/Spinner';
import api from '../../services/api';
import '../../styles/checkout/resumen.css'; 
import { FaWhatsapp } from "react-icons/fa";

const Resumen = ({setNumCartItems}) => {
  // ✅ Validar que puede estar en este paso (requiere carrito + datos personales)
  useStepValidation(3);
  
  const navigate = useNavigate();
  const { cartData, customerData, clearCheckoutData } = useCheckout();
  const { vesRate } = useVESPrice();
  const [captchaToken, setCaptchaToken] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [respuesta, setRespuesta] = useState(null);

  const nombreCompleto = `${customerData.nombre_carrito} ${customerData.apellido_carrito}`.trim();
  const totalBs = cartData.totalUSD * vesRate;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken) {
      alert('Por favor, verifica que no eres un robot.');
      return;
    }
    setEnviando(true);

    const payload = {
      nombre_carrito: nombreCompleto,
      telefono_carrito: customerData.telefono_carrito,
      cedula_carrito: customerData.cedula_carrito,
      metodo_pago: customerData.metodo_pago,
      metodo_envio: customerData.metodo_envio,
      codigo_carrito: cartData.cart_code,
      captcha: captchaToken,
      total_bs: totalBs.toFixed(2),
      tasa_bcv: vesRate.toString()  
    };

    try {
      const response = await api.post('/checkout/', payload);
      const data = response.data;  // ← axios ya parsea el JSON
      
      // ✅ Éxito: mostrar confirmación
      setRespuesta(data);
      setNumCartItems(0);
      clearCheckoutData();
      
    } catch (error) {
      // ✅ Si el servidor respondió con error (4xx, 5xx)
      if (error.response && error.response.data) {
        alert(error.response.data.error || 'Error al procesar la cotización');
      } else {
        // ✅ Si hay warning en la respuesta pero fue exitosa
        alert('Error de conexión. Intenta de nuevo.');
      }
      console.error(error);
    } finally {
      setEnviando(false);
    }
};

  const onChangeCaptcha = (value) => {
    setCaptchaToken(value);
  };

  if (respuesta) {
    return (
      <section className="section-resumen">
        <div className="success-message">
          <h2>¡Cotización enviada!</h2>
          <p>Referencia: <strong>{respuesta.referencia}</strong></p>
          <p>{respuesta.mensaje}</p>

          <p><strong>¿No te llego el mensaje de Whatsapp?</strong> Haz click en boton!</p>
          <button className='link-ws'>
            <a href={respuesta.whatsapp_link} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
              Ir a WhatsApp
            </a>
          </button>
        </div>
      </section>
    );
  }

  if (enviando) return <Spinner loading={true} />;

  return (
    <section className="section-resumen">
      <div className="content-resumen">
        <StepShop paso={3} />
        <div className="detail-resumen">
           <h2>Resumen del Pedido</h2>

          <div className="box-resumen">
            <div className='product-text'>
              <h3>Productos</h3>
              {cartData.items.map((item, idx) => (
                  <div className='div-product_detail' key={idx}>
                    <p className='detail-product_text'><span className='quantity-text'>{item.cantidad}</span> x {item.producto?.nombre_producto || 'Producto'}  <span className='price-text'>${item.producto?.precio_actual}</span></p>
                  </div>  
              ))}
            </div>
            
            <div className="totales">
              <h3>Monto a Cancelar</h3>
              <div className='flex-price'>
                  <p><strong>Total USD:</strong></p><span className='total-span'>${cartData.totalUSD.toFixed(2)}</span>
              </div>
              <div className='flex-price'>
                  <p><strong>Tasa BCV:</strong></p><span className='total-span'>Bs. {vesRate}</span>
              </div>
              <div className='flex-price'>
                  <p><strong>Total Bs:</strong></p><span className='total-span'>Bs. {totalBs.toFixed(2)}</span>
              </div>
            </div>

            <div className="datos-personales">
              <h3>Datos Personales</h3>
              <p className='nombre'><strong>Nombre:</strong> <br />{nombreCompleto}</p>
              <p className='cedula'><strong>Cédula:</strong> <br />{customerData.cedula_carrito}</p>
              <p className='tlf'><strong>Teléfono:</strong> <br />{customerData.telefono_carrito}</p>
              <p className='meth_pago'><strong>Método de pago:</strong> <br />{customerData.metodo_pago}</p>
              <p className='meth_del'><strong>Método de envío:</strong> <br />{customerData.metodo_envio}</p>
            </div>
          </div>
        </div>

        <div className="aviso-whatsapp">
          <FaWhatsapp className="icon-ws" />
          <p>
              <strong>Importante:</strong> Asegúrate de que el número 
              <strong> {customerData.telefono_carrito}</strong> tenga 
              WhatsApp activo. La confirmación llegará por ese medio.
          </p>
      </div>

        <form onSubmit={handleSubmit} className='form-resumen'>
          <ReCAPTCHA
            sitekey="6LfNJ60tAAAAAITHhGIUsFm7DTNSJt4EDeyFmqOd"
            onChange={onChangeCaptcha}
          />
          <button type="submit" className="btn-continuar" disabled={!captchaToken}>
            Enviar Cotización
          </button>
        </form>
      </div>
    </section>
  );
};

export default Resumen;