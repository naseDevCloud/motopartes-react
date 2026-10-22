import React, { useEffect, useRef, useState } from 'react'
import '../../styles/landing/motoInitial.css'

const MotoInitial = () => {
  const sectionRef = useRef(null);
  const moveInteractionRef = useRef(null);
  const [parallaxValues, setParallaxValues] = useState({
    translateY: 0,
    opacity: 1,
    scale: 1
  });

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current || !moveInteractionRef.current) return;
      
      const sectionRect = sectionRef.current.getBoundingClientRect();
      const sectionTop = sectionRect.top;
      const sectionHeight = sectionRect.height;
      const windowHeight = window.innerHeight;
      
      // Calcular progreso de visibilidad
      let progress = 0;
      let translateY = 0;
      
      if (sectionTop <= 0) {
        // La sección está saliendo por arriba
        progress = Math.min(Math.abs(sectionTop) / (sectionHeight * 0.7), 1);
        
        // *** CAMBIO CLAVE: Parallax continúa hacia abajo ***
        // Usamos el valor absoluto de sectionTop para que siga aumentando
        translateY = Math.abs(sectionTop) * 0.15; // Siempre positivo = hacia abajo
        
      } else if (sectionTop > 0) {
        // La sección está entrando desde abajo
        progress = 0;
        translateY = 0; // Comienza desde la posición original
      }
      
      // Limitar el movimiento máximo para que no se vaya demasiado lejos
      const maxTranslateY = sectionHeight * 0.5; // Máximo 50% de la altura de la sección
      translateY = Math.min(translateY, maxTranslateY);
      
      // Calcular opacidad
      const opacity = 1 - (progress * 0.8);
      
      // Escala sutil
      const scale = 1 - (progress * 0.05);
      
      if (sectionTop < windowHeight && sectionTop > -sectionHeight * 2) {
        setParallaxValues({
          translateY: translateY,
          opacity: Math.max(0.2, opacity),
          scale: Math.max(0.95, scale)
        });
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className='content-initial' id='content-initial' ref={sectionRef}>
      <div className="gradient-bg_initial">
        <div className="info-content_initial">
          <div 
            className='move-interaction' 
            ref={moveInteractionRef}
            style={{
              transform: `translateY(${parallaxValues.translateY}px) scale(${parallaxValues.scale})`,
              opacity: parallaxValues.opacity,
              transition: 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            }}
          >
            <span className='text-border'>ESTANDAR EN PRECISIÓN</span>
            <h1 className="title-initial">
              Mantenimiento de <span className="text-red">Calidad</span><br />
              para tu Aventura<span className='text-red'>.</span>
            </h1>
            <p className="description-initial">
              Especialistas en motos de 150cc a 650cc. Elevamos el estándar del<br /> 
              cuidado mecánico con tecnología de diagnóstico avanzada <br />
              y manos expertas.
            </p>
            <div className="buttons-redirect">
              <button type="submit" className='whatsapp-link'><a href="#content-ubi">Agendar Servicio</a></button>
              <button type="submit" className='scroll-button' ><a href="#bar-range">Explorar</a></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MotoInitial