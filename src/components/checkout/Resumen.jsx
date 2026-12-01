// src/components/checkout/Resumen.jsx

import { useState, useEffect } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useCheckout } from '../../contexts/CheckoutContext';
import { useAuth } from '../../contexts/AuthContext';
import { useStepValidation } from '../../hooks/useStepValidation';
import useVESPrice from '../../hooks/useVESPrice';
import StepShop from '../ui/StepShop';
import Spinner from '../ui/Spinner';
import api from '../../services/api';
import '../../styles/checkout/resumen.css';
import { FaWhatsapp, FaMoneyBillWave, FaBirthdayCake } from "react-icons/fa";

// Mensajes amigables: nunca mostramos el error crudo que devuelve el backend.
const MENSAJES_ERROR = {
    400: 'Revisa los datos de tu cotización e inténtalo de nuevo.',
    401: 'Tu sesión expiró. Inicia sesión nuevamente.',
    403: 'No tienes permiso para realizar esta acción.',
    404: 'Tu carrito ya no está disponible. Actualízalo e inténtalo de nuevo.',
    429: 'Demasiados intentos. Espera unos minutos antes de intentar de nuevo.',
    500: 'Ocurrió un error en el servidor. Inténtalo de nuevo en unos minutos.',
    503: 'El servicio no está disponible en este momento. Inténtalo más tarde.',
};

const getFriendlyError = (error) => {
    if (!error?.response) {
        return 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.';
    }
    return MENSAJES_ERROR[error.response.status]
        || 'No pudimos procesar tu cotización. Inténtalo de nuevo.';
};

// La fecha de disponibilidad llega como 'YYYY-MM-DD'. Se formatea a mano para
// no depender de `new Date(...)`, que interpreta el ISO como UTC y en
// America/Caracas mostraría el día anterior.
const formatearFechaISO = (iso) => {
    if (!iso) return '';
    const [anio, mes, dia] = String(iso).split('-');
    if (!anio || !mes || !dia) return iso;
    return `${dia}/${mes}/${anio}`;
};

const Resumen = ({ setNumCartItems }) => {
    useStepValidation(3);

    const { cartData, customerData, clearCheckoutData } = useCheckout();
    const { user } = useAuth();
    const { vesRate } = useVESPrice();
    // Sin tasa no se muestran totales en Bs ni se permite enviar la cotización.
    const tasaDisponible = Boolean(vesRate) && Number(vesRate) > 0;
    const [captchaToken, setCaptchaToken] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [respuesta, setRespuesta] = useState(null);
    const [submitError, setSubmitError] = useState('');
    const [n8nActivo, setN8nActivo] = useState(true);

    const nombreCompleto = `${customerData.nombre_carrito} ${customerData.apellido_carrito}`.trim();
    const totalBs = tasaDisponible ? cartData.totalUSD * Number(vesRate) : null;

    // El backend vuelve a calcular este descuento y es la fuente de verdad.
    // El frontend solo lo muestra como vista previa.
    //
    // `descuento_cumpleanos_disponible` llega en /auth/me/ y es false cuando el
    // cliente ya consumió el beneficio en los últimos 365 días. Se compara con
    // `!== false` para no ocultar la vista previa mientras la sesión aún no se
    // ha sincronizado (ahí el campo todavía no existe en el objeto local).
    const porcentajeDescuento = Number(user?.porcentaje_descuento_cumpleanos) || 0;
    const descuentoDisponible = user?.descuento_cumpleanos_disponible !== false;
    const aplicaDescuento = Boolean(user?.es_cumpleanos_hoy)
        && porcentajeDescuento > 0
        && descuentoDisponible;
    const yaUsoDescuento = Boolean(user?.es_cumpleanos_hoy) && !descuentoDisponible;
    const fechaDisponible = formatearFechaISO(user?.descuento_cumpleanos_disponible_el);
    const descuentoUSD = aplicaDescuento
        ? (cartData.totalUSD * porcentajeDescuento) / 100
        : 0;
    const descuentoBs = aplicaDescuento && totalBs !== null
        ? (totalBs * porcentajeDescuento) / 100
        : 0;
    const totalConDescuentoUSD = cartData.totalUSD - descuentoUSD;
    const totalConDescuentoBs = totalBs !== null ? totalBs - descuentoBs : null;

    const tienePagoEfectivo = cartData.items?.some(
        item => item.tipo_precio_elegido === 'oferta_usd' || item.es_pago_efectivo
    );

    console.log('Items en el resumen:', cartData.items);
    useEffect(() => {
        api.get('/n8n-status/')
            .then(res => setN8nActivo(res.data.is_active))
            .catch(err => {
                console.warn("No se pudo verificar n8n, asumiendo caído por seguridad:", err);
                setN8nActivo(false);
            });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!captchaToken) {
            alert('Por favor, verifica que no eres un robot.');
            return;
        }

        if (!tasaDisponible) {
            alert('Tasa no disponible, consulte con la tienda');
            return;
        }
        setEnviando(true);
        setSubmitError('');

        const payload = {
            nombre_carrito: nombreCompleto,
            telefono_carrito: customerData.telefono_carrito,
            cedula_carrito: customerData.cedula_carrito,
            metodo_pago: customerData.metodo_pago,
            metodo_envio: customerData.metodo_envio,
            codigo_carrito: cartData.cart_code,
            captcha: captchaToken,
            // SEGURIDAD (A2): ya NO se envían total_bs ni tasa_bcv.
            // El backend recalcula ambos en el servidor.
        };

        try {
            const response = await api.post('/checkout/', payload);
            setRespuesta(response.data);
            setNumCartItems(0);
            clearCheckoutData();
        } catch (error) {
            setSubmitError(getFriendlyError(error));
            console.error('Error en el checkout:', error?.response?.status || 'sin respuesta');
        } finally {
            setEnviando(false);
        }
    };

    if (respuesta) {
        return (
            <section className="section-resumen">
                <div className="success-message">
                    <span className="success-eyebrow">¡Éxito!</span>
                    <h2>Cotización enviada</h2>
                    <p>Referencia: <strong>{respuesta.referencia}</strong></p>

                    {respuesta.descuento_cumpleanos?.aplicado && (
                        <p className="success-discount">
                            <FaBirthdayCake aria-hidden="true" />
                            {' '}Descuento por cumpleaños aplicado:
                            {' '}-${Number(respuesta.descuento_cumpleanos.monto_usd || 0).toFixed(2)} USD
                            {' '}({Number(respuesta.descuento_cumpleanos.porcentaje || 0).toFixed(2)}%).
                        </p>
                    )}

                    {!respuesta.descuento_cumpleanos?.aplicado
                        && respuesta.descuento_cumpleanos?.motivo === 'ya_usado_este_ano' && (
                        <p className="success-discount-note">
                            <FaBirthdayCake aria-hidden="true" />
                            {' '}Ya habías usado tu descuento de cumpleaños en los últimos
                            365 días, así que esta cotización se generó al precio normal.
                            {respuesta.descuento_cumpleanos?.disponible_el && (
                                <> Podrás volver a usarlo el
                                    {' '}{formatearFechaISO(respuesta.descuento_cumpleanos.disponible_el)}.</>
                            )}
                        </p>
                    )}
                    
                    {n8nActivo ? (
                        <>
                            <p>{respuesta.mensaje}</p>
                            <p><strong>¿No te llegó el mensaje de WhatsApp?</strong> Haz click en el botón</p>
                        </>
                    ) : (
                        <div style={{ background: 'rgba(243, 156, 18, 0.2)', padding: '1rem', borderRadius: '8px', margin: '1rem 0', border: '1px solid #f39c12' }}>
                            <p style={{ margin: 0, fontWeight: 'bold', color: '#f39c12' }}>
                                ⚠️ El envío automático por WhatsApp está en mantenimiento.
                            </p>
                            <p style={{ margin: '0.5rem 0 0 0' }}>
                                Tu cotización fue creada con éxito. Por favor, selecciona el enlace para hablar directamente con la tienda y coordinar tu pedido.
                            </p>
                        </div>
                    )}
                    
                    <a href={respuesta.whatsapp_link} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                        Ir a WhatsApp
                    </a>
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
                    <header className="header-resumen">
                        <span className="resumen-eyebrow">Paso Final</span>
                        <h2>Resumen del Pedido</h2>
                    </header>

                    <div className="box-resumen">
                        <div className='product-text'>
                            <h3>Productos</h3>
                            {cartData.items.map((item, idx) => (
                                <div className='div-product_detail' key={idx}>
                                    <p className='detail-product_text'>
                                        <span className='quantity-text'>{item.cantidad}x</span> 
                                        <span className="name-text">{item.producto?.nombre_producto || 'Producto'}</span>
                                        
                                        {/* ✅ MOSTRAMOS LA VARIANTE EN EL RESUMEN */}
                                        {item.variante_elegida && (
                                            <span style={{ fontSize: '0.85rem', color: '#ff4949', display: 'block', width: '100%', marginTop: '4px' }}>
                                                <strong>Color:</strong> {item.variante_elegida}
                                            </span>
                                        )}

                                        <span className='price-text'>USD ${parseFloat(item.precio_unitario || item.producto?.precio_actual || 0).toFixed(2)}</span>
                                        {item.es_pago_efectivo && (
                                            <span className="badge-efectivo-inline">
                                                <FaMoneyBillWave /> Efectivo
                                            </span>
                                        )}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="datos-personales">
                            <h3>Datos Personales</h3>
                            <p className='nombre'><strong>Nombre:</strong> <br />{nombreCompleto}</p>
                            <p className='cedula'><strong>Cédula:</strong> <br />{customerData.cedula_carrito}</p>
                            <p className='tlf'><strong>Teléfono:</strong> <br />{customerData.telefono_carrito}</p>
                            <p className='meth_pago'><strong>Método de pago:</strong> <br />{customerData.metodo_pago}</p>
                            <p className='meth_del'><strong>Método de envío:</strong> <br />{customerData.metodo_envio}</p>
                        </div>

                        <div className="totales">
                            <h3>Monto a Cancelar</h3>

                            {aplicaDescuento && (
                                <>
                                    <div className='flex-price'>
                                        <p>Subtotal USD</p>
                                        <span className='total-span'>${cartData.totalUSD.toFixed(2)}</span>
                                    </div>
                                    <div className='flex-price descuento-cumpleanos'>
                                        <p>Descuento de Cumpleaños (-{porcentajeDescuento.toFixed(2)}%)</p>
                                        <span className='total-span descuento'>-${descuentoUSD.toFixed(2)}</span>
                                    </div>
                                </>
                            )}

                            <div className='flex-price'>
                                <p>Total USD</p>
                                <span className='total-span'>
                                    ${(aplicaDescuento ? totalConDescuentoUSD : cartData.totalUSD).toFixed(2)}
                                </span>
                            </div>
                            <div className='flex-price'>
                                <p>Tasa BCV</p>
                                <span className='total-span'>{vesRate ? `Bs. ${vesRate}` : '—'}</span>
                            </div>
                            <div className='flex-price row-total-resumen'>
                                <p>Total Bs</p>
                                <span className='total-span'>
                                    {tasaDisponible
                                        ? `Bs. ${(aplicaDescuento ? totalConDescuentoBs : totalBs).toFixed(2)}`
                                        : '—'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="avisos"> 
                    {aplicaDescuento && (
                        <div className="aviso-cumpleanos">
                            <FaBirthdayCake className="icon-cumpleanos" aria-hidden="true" />
                            <p>
                                <strong>¡Feliz cumpleaños!</strong> Aplicamos un
                                <strong> {porcentajeDescuento.toFixed(2)}% de descuento</strong>
                                {' '}a tu cotización de hoy.
                            </p>
                        </div>
                    )}

                    {yaUsoDescuento && (
                        <div className="aviso-cumpleanos">
                            <FaBirthdayCake className="icon-cumpleanos" aria-hidden="true" />
                            <p>
                                <strong>¡Feliz cumpleaños!</strong> Ya usaste tu descuento de
                                cumpleaños en los últimos 365 días, así que esta vez no se
                                aplica.
                                {fechaDisponible && (
                                    <> Podrás volver a usarlo el <strong>{fechaDisponible}</strong>.</>
                                )}
                            </p>
                        </div>
                    )}

                    {tienePagoEfectivo && (
                        <div className="aviso-efectivo">
                            <FaMoneyBillWave className="icon-efectivo" />
                            <p>
                                <strong>Importante:</strong> Tu cotización incluye producto(s) con
                                <strong> oferta válida SOLO pagando en efectivo USD</strong>.
                                El vendedor te confirmará el monto en efectivo a pagar.
                            </p>
                        </div>
                    )}

                    <div className="aviso-whatsapp">
                        <FaWhatsapp className="icon-ws" />
                        <p>
                            <strong>Importante:</strong> Asegúrate de que el número
                            <strong> {customerData.telefono_carrito}</strong> tenga WhatsApp activo.
                            La confirmación llegará por ese medio.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className='form-resumen'>
                    {submitError && (
                        <p className="resumen-error" role="alert">
                            {submitError}
                        </p>
                    )}

                    {!tasaDisponible && (
                        <p className="resumen-error" role="alert">
                            Tasa no disponible, consulte con la tienda
                        </p>
                    )}

                    <ReCAPTCHA
                        sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                        onChange={setCaptchaToken}
                    />
                    <button type="submit" className="btn-continuar" disabled={!captchaToken || !tasaDisponible}>
                        Enviar Cotización
                    </button>
                </form>
            </div>
        </section>
    );
};

export default Resumen;