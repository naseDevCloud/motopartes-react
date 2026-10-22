import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMobile, FaDesktop, FaSearch, FaCartPlus, FaClipboardList,FaUserCheck, FaWhatsapp } from 'react-icons/fa';
import { TbLayersSelectedBottom } from "react-icons/tb";
import '../../styles/pages/howToUse.css';

const HowToUse = () => {
  const [activeView, setActiveView] = useState('mobile');


  const screenshots = {
    mobile: {
      paso1: '/screenshots/mobile/paso-1-explorar.png',
      paso2: '/screenshots/mobile/paso-2-seleccionar.png',
      paso3: '/screenshots/mobile/paso-2-carrito.png',
      paso4: '/screenshots/mobile/paso-3-datos.png',
      paso5: '/screenshots/mobile/paso-4-verificar.png',
      paso6: '/screenshots/mobile/paso-5-whatsapp.png'
    },
    desktop: {
      paso1: '/screenshots/desktop/paso-1-explorar.png',
      paso2: '/screenshots/desktop/paso-2-seleccionar.png',
      paso3: '/screenshots/desktop/paso-2-carrito.png',
      paso4: '/screenshots/desktop/paso-3-datos.png',
      paso5: '/screenshots/desktop/paso-4-verificar.png',
      paso6: '/screenshots/desktop/paso-5-whatsapp.png'
    }
  };

  const pasos = [
    {
      id: 1,
      titulo: 'Explora el Catálogo',
      descripcion: 'Navega por las categorías o utiliza los filtros para encontrar el repuesto que necesitas.',
      icono: <FaSearch />,
      screenshotKey: 'paso1',
      detalle: 'Puedes filtrar por marca, modelo de moto, rango de precio y categoría.'
    },
    {
      id: 2,
      titulo: 'Selecciona el Producto',
      descripcion: 'Escoge el repuesto que deseas y revisa los detalles antes de agregarlo al carrito.',
      icono: <TbLayersSelectedBottom />,
      screenshotKey: 'paso2',
      detalle: 'Puedes validar que el repuesto sea compatible con tu modelo de moto.'
    },
    {
      id: 3,
      titulo: 'Agrega al Carrito',
      descripcion: 'Selecciona la cantidad deseada y agrega los productos a tu carrito de compras.',
      icono: <FaCartPlus />,
      screenshotKey: 'paso3',
      detalle: 'Puedes modificar cantidades o eliminar productos en cualquier momento.'
    },
    {
      id: 4,
      titulo: 'Completa tus Datos',
      descripcion: 'Ingresa tu información personal, método de pago y envío preferido.',
      icono: <FaClipboardList />,
      screenshotKey: 'paso4',
      detalle: 'Tus datos son protegidos según nuestra política de privacidad.'
    },
    {
      id: 5,
      titulo: 'Verifica y Confirma',
      descripcion: 'Confirma y recibe tu cotización vía WhatsApp para finalizar la compra.',
      icono: <FaUserCheck />,
      screenshotKey: 'paso5',
      detalle: 'Puedes hacer seguimiento de tu cotización en cualquier momento.'
    },
    {
      id: 6,
      titulo: 'Recibe tu Cotización',
      descripcion: 'Confirma y recibe tu cotización vía WhatsApp para finalizar la compra.',
      icono: <FaWhatsapp />,
      screenshotKey: 'paso6',
      detalle: 'Puedes hacer seguimiento de tu cotización en cualquier momento.'
    },
  ];

 const getScreenshot = (paso) => {
    const screenshotKey = paso.screenshotKey;
    return screenshots[activeView]?.[screenshotKey] || null;
  };

  // Función para manejar cambio de vista
  const handleViewChange = (view) => {
    setActiveView(view);
  };

  return (
    <section className="section-howto">
      <div className="container-howto">
        <header className="howto-header">
          <h1>Cómo Usar la Plataforma</h1>
          <p>Guía paso a paso para cotizar repuestos de manera fácil y rápida</p>
        </header>

        {/* Selector de vista */}
        <div className="view-selector">
          <button
            className={`btn-view ${activeView === 'mobile' ? 'active' : ''}`}
            onClick={() => handleViewChange('mobile')}
          >
            <FaMobile /> Vista Móvil
          </button>
          <button
            className={`btn-view ${activeView === 'desktop' ? 'active' : ''}`}
            onClick={() => handleViewChange('desktop')}
          >
            <FaDesktop /> Vista Escritorio
          </button>
        </div>

        {/* Pasos */}
        <div className="pasos-grid">
          {pasos.map((paso) => {
            const screenshot = getScreenshot(paso);
            
            return (
              <div key={paso.id} className="paso-card">
                <div className="paso-numero">{paso.id}</div>
                <div className="paso-icono">{paso.icono}</div>
                <h3>{paso.titulo}</h3>
                <p>{paso.descripcion}</p>
                
                {/* Dispositivo con screenshot dinámico */}
                <div className={`device-container ${activeView}`}>
                  <div className="device-frame">
                    {activeView === 'mobile' ? (
                      <div className="mobile-frame">
                        <div className="mobile-notch" />
                        <div className="mobile-screen">
                          {screenshot ? (
                            <img 
                              src={screenshot} 
                              alt={`${paso.titulo} - Vista Móvil`}
                              loading="lazy"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextElementSibling.style.display = 'flex';
                              }}
                            />
                          ) : (
                            <div className="screenshot-placeholder">
                              <span>📱</span>
                              <p>Screenshot pendiente</p>
                            </div>
                          )}
                          {/* Placeholder de respaldo si la imagen falla */}
                          <div className="screenshot-placeholder" style={{ display: screenshot ? 'none' : 'flex' }}>
                            <span>📱</span>
                            <p>Screenshot pendiente</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="desktop-frame">
                        <div className="desktop-bar">
                          <span className="dot red" />
                          <span className="dot yellow" />
                          <span className="dot green" />
                        </div>
                        <div className="desktop-screen">
                          {screenshot ? (
                            <img 
                              src={screenshot} 
                              alt={`${paso.titulo} - Vista Escritorio`}
                              loading="lazy"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextElementSibling.style.display = 'flex';
                              }}
                            />
                          ) : (
                            <div className="screenshot-placeholder">
                              <span>🖥️</span>
                              <p>Screenshot pendiente</p>
                            </div>
                          )}
                          {/* Placeholder de respaldo si la imagen falla */}
                          <div className="screenshot-placeholder" style={{ display: screenshot ? 'none' : 'flex' }}>
                            <span>🖥️</span>
                            <p>Screenshot pendiente</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="paso-detalle">
                  <p>{paso.detalle}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Consejos adicionales */}
        <div className="consejos-section">
          <h2>Consejos Útiles</h2>
          <div className="consejos-grid">
            <div className="consejo-card">
              <h4>🔍 Búsqueda Precisa</h4>
              <p>Utiliza el filtro de inicio para ubicar partes exactas de tu modelo de moto.</p>
            </div>
            <div className="consejo-card">
              <h4>🛒 Verifica tu Carrito</h4>
              <p>Revisa cantidades y precios antes de confirmar tu cotización.</p>
            </div>
            <div className="consejo-card">
              <h4>📱 Mantén WhatsApp Activo</h4>
              <p>La confirmación final se realiza a través de WhatsApp.</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="howto-cta">
          <Link to="/tienda/todos-los-productos/" className="btn-comenzar">
            Comenzar a Cotizar
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowToUse;