import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
    FaTruck, FaMoneyBillWave, FaWhatsapp, FaShieldAlt, 
    FaClock, FaBoxOpen, FaUndo, FaChevronDown 
} from 'react-icons/fa';
import '../../styles/pages/faq.css';

const FAQ = () => {
    const [openIndex, setOpenIndex] = useState(null);

    const preguntas = [
        {
            id: 1,
            icono: <FaWhatsapp />,
            pregunta: '¿Cómo realizo una cotización?',
            respuesta: 'Solo debes agregar los productos que necesitas al carrito, completar tus datos personales y hacer clic en "Enviar Cotización". Recibirás la cotización completa por WhatsApp al número que registraste, donde podrás confirmar y coordinar el pago y la entrega.'
        },
        {
            id: 2,
            icono: <FaMoneyBillWave />,
            pregunta: '¿Qué métodos de pago aceptan?',
            respuesta: 'Aceptamos múltiples métodos para tu comodidad: Efectivo, Pago Móvil, Punto de Venta, PayPal y Binance (USDT). Los datos específicos de cada método se incluyen automáticamente en tu cotización según elijas.'
        },
        {
            id: 3,
            icono: <FaTruck />,
            pregunta: '¿Cómo funciona el envío y delivery?',
            respuesta: 'Ofrecemos tres modalidades: Delivery (entrega en 24-48 horas hábiles con costo según tu zona), Retiro personal en tienda (sin costo adicional, listo en 2 horas) o Coordinación directa con la tienda para casos especiales.'
        },
        {
            id: 4,
            icono: <FaClock />,
            pregunta: '¿En qué horarios procesan los pedidos?',
            respuesta: 'Nuestros horarios de atención son de Lunes a Viernes de 8:00 AM a 6:00 PM y Sábados de 8:00 AM a 2:00 PM. Los pedidos fuera de horario se procesan al siguiente día hábil. Puedes verificar el estado de la tienda en tiempo real al finalizar tu compra.'
        },
        {
            id: 5,
            icono: <FaUndo />,
            pregunta: '¿Puedo cambiar o devolver un producto?',
            respuesta: 'Sí, aceptamos cambios y devoluciones dentro de los primeros 7 días posteriores a la recepción, siempre que el producto esté en su empaque original y sin uso. Algunos productos eléctricos o especiales pueden tener restricciones. Contáctanos por WhatsApp para gestionar tu caso.'
        },
        {
            id: 6,
            icono: <FaShieldAlt />,
            pregunta: '¿Es segura mi información personal?',
            respuesta: 'Absolutamente. Toda la información que nos proporcionas se maneja de forma confidencial y encriptada. No compartimos tus datos con terceros y solo los usamos para procesar tu cotización y coordinar la entrega. Cumplimos con políticas de protección de datos.'
        },
        {
            id: 7,
            icono: <FaBoxOpen />,
            pregunta: '¿Los productos tienen garantía?',
            respuesta: 'Todos nuestros productos son originales y cuentan con garantía del fabricante. La duración varía según la marca y el tipo de repuesto. Te recomendamos consultar la garantía específica al recibir tu pedido. Para reclamos, contáctanos por WhatsApp con tu referencia de compra.'
        },
    ];

    const toggleQuestion = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section className="section-faq">
            <div className="container-faq">
                {/* Header */}
                <header className="faq-header">
                    <h1>Preguntas Frecuentes</h1>
                    <p>Encuentra respuestas rápidas a las dudas más comunes</p>
                </header>

                {/* Lista de preguntas */}
                <div className="faq-list">
                    {preguntas.map((item, index) => (
                        <div 
                            key={item.id} 
                            className={`faq-item ${openIndex === index ? 'active' : ''}`}
                        >
                            <button 
                                className="faq-question"
                                onClick={() => toggleQuestion(index)}
                                aria-expanded={openIndex === index}
                            >
                                <span className="faq-icon">{item.icono}</span>
                                <span className="faq-text">{item.pregunta}</span>
                                <FaChevronDown className="faq-chevron" />
                            </button>
                            
                            <div className="faq-answer">
                                <div className="faq-answer-content">
                                    <p>{item.respuesta}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* CTA final */}
                <div className="faq-cta">
                    <h3>¿No encuentras lo que buscas?</h3>
                    <p>Estamos aquí para ayudarte</p>
                    <div className="faq-cta-buttons">
                        <Link to="/consulta-cotizacion/" className="btn-faq-primary">
                            Consultar mi cotización
                        </Link>
                        <Link to="/tienda/todos-los-productos/" className="btn-faq-secondary">
                            Ver productos
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FAQ;