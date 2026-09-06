import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/ui/cookieConsent.css';

const CookieConsent = () => {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Verificar si ya aceptó cookies
    const cookiesAccepted = localStorage.getItem('cookies_consent');
    
    if (!cookiesAccepted) {
      // Mostrar el modal después de un pequeño delay
      const timer = setTimeout(() => {
        setShowModal(true);
      }, 1500); // Aparece después de 1.5 segundos
    
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('cookies_consent', 'all');
    setShowModal(false);
  };

  const handleAcceptEssential = () => {
    localStorage.setItem('cookies_consent', 'essential');
    setShowModal(false);
  };

  const handleReject = () => {
    localStorage.setItem('cookies_consent', 'rejected');
    setShowModal(false);
  };

  if (!showModal) return null;

  return (
    <div className="cookie-consent-overlay">
      <div className="cookie-consent-modal">
        <div className="cookie-consent-header">
          <span className="cookie-icon">🍪</span>
          <h3>Política de Cookies y Privacidad</h3>
        </div>

        <div className="cookie-consent-body">
          <p>
            Utilizamos cookies propias y de terceros para mejorar su experiencia de navegación, 
            analizar el tráfico del sitio y personalizar el contenido mostrado.
          </p>
          <p>
            Al continuar navegando, usted acepta nuestra{' '}
            <Link to="/politicas-privacidad" className="cookie-link" onClick={() => setShowModal(false)}>
              Política de Privacidad
            </Link>{' '}
            y{' '}
            <Link to="/politicas-privacidad" className="cookie-link" onClick={() => setShowModal(false)}>
              Política de Cookies
            </Link>.
          </p>
        </div>

        <div className="cookie-consent-actions">
          <button className="btn-cookie-reject" onClick={handleReject}>
            Rechazar
          </button>
          <button className="btn-cookie-essential" onClick={handleAcceptEssential}>
            Solo Esenciales
          </button>
          <button className="btn-cookie-accept" onClick={handleAcceptAll}>
            Aceptar Todo
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;