import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import { useCheckout } from '../../contexts/CheckoutContext';
import useVESPrice from '../../hooks/useVESPrice';
import StepShop from '../ui/StepShop';
import Spinner from '../ui/Spinner';
import './resumen.css'; 

const Resumen = () => {
  const navigate = useNavigate();
  const { cartData, customerData, clearCheckoutData } = useCheckout();
  const { vesRate } = useVESPrice();
  const [captchaToken, setCaptchaToken] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [respuesta, setRespuesta] = useState(null);

  // Concatenar nombre completo (como lo espera el backend)
  const nombreCompleto = `${customerData.nombre_carrito} ${customerData.apellido_carrito}`.trim();

  // Total en Bs usando la tasa BCV del contexto
  const totalBs = cartData.totalUSD * vesRate;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken) {
      alert('Por favor, verifica que no eres un robot.');
      return;
    }
    setEnviando(true);

    // Construir payload para el backend
    const payload = {
      nombre_carrito: nombreCompleto,
      telefono_carrito: customerData.telefono_carrito,
      cedula_carrito: customerData.cedula_carrito,
      metodo_pago: customerData.metodo_pago,
      metodo_envio: customerData.metodo_envio,
      codigo_carrito: cartData.cart_code,
      captcha: captchaToken,         // ← token para backend
      total_bs: totalBs.toFixed(2),      // NUEVO
      tasa_bcv: vesRate.toString()  
    };

    try {
      const response = await fetch('http://localhost:8000/tienda/api/checkout/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (response.ok) {
        setRespuesta(data);         // guardamos la respuesta (whatsapp_link, referencia)
        clearCheckoutData();        // limpia contexto y localStorage
      } else {
        alert(data?.error || 'Error al procesar la cotización');
      }
    } catch (error) {
      alert('Error de conexión con el servidor');
      console.error(error);
    } finally {
      setEnviando(false);
    }
  };

  const onChangeCaptcha = (value) => {
    setCaptchaToken(value); // token que devuelve Google
  };

  // Si ya se envió, mostrar pantalla de éxito
  if (respuesta) {
    return (
      <section className="section-resumen">
        <div className="success-message">
          <h2>¡Cotización enviada!</h2>
          <p>Referencia: <strong>{respuesta.referencia}</strong></p>
          <p>{respuesta.mensaje}</p>
          <button>
            <a href={respuesta.whatsapp_link} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
              Ir a WhatsApp
            </a>
          </button>
        </div>
      </section>
    );
  }

  // Mientras se envía
  if (enviando) return <Spinner loading={true} />;

  // Vista normal del resumen
  return (
    <section className="section-resumen">
      <div className="content-resumen">
        <StepShop paso={3} />
        <div className="detail-resumen">
           <h2>Resumen del Pedido</h2>

          {/* Resumen del carrito */}
          <div className="box-resumen">
            

            <div className='product-text'>
              <h3>Productos</h3>



              {cartData.items.map((item, idx) => (

                  <div className='div-product_detail' key={idx}>
                    <p className='detail-product_text'><span className='quantity-text'>{item.cantidad}</span> x {item.producto?.nombre_producto || 'Producto'}  <span className='price-text'>${item.producto?.precio_producto}</span></p>
                    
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

              {/* Datos del cliente */}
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
       


        {/* CAPTCHA y botón de envío */}
        <form onSubmit={handleSubmit} className='form-resumen'>
          <ReCAPTCHA
            sitekey="6LdtxM0sAAAAAJ-HCfaYz9t8MmGdonwEm_fMOvrG" // clave de prueba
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