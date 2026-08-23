import { useEffect, useRef, useState, useCallback } from 'react';
import '../../styles/landing/scrollX.css';

const ScrollX = () => {
  const sectionRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const itemRefs = useRef([]);
  const [activeCardIndex, setActiveCardIndex] = useState(-1);
  const [isScrollComplete, setIsScrollComplete] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detectar si es dispositivo móvil
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 640); // 40rem = 640px
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Función para verificar qué tarjeta está en el rango visual
  const checkVisibleCards = useCallback(() => {
    if (!scrollContainerRef.current) return;

    const viewportWidth = window.innerWidth;
    
    // Rango visual adaptable:
    // PC: primeros 40% del viewport
    // Móvil: primeros 60% del viewport
    const visualRange = isMobile 
      ? viewportWidth * 0.6  // 60% para móviles
      : viewportWidth * 0.4; // 40% para PC

    let cardFlipped = false;

    // Revisar cada tarjeta (empezando desde 1 para saltar el título)
    for (let i = 1; i < itemRefs.current.length; i++) {
      const item = itemRefs.current[i];
      if (!item) continue;

      const itemRect = item.getBoundingClientRect();
      const itemCenter = itemRect.left + itemRect.width / 2;

      // Si la tarjeta está en el rango visual izquierdo
      if (itemCenter > 0 && itemCenter < visualRange) {
        setActiveCardIndex(i);
        flipCard(item, true);
        cardFlipped = true;
        break;
      }
    }

    // Si ninguna tarjeta está en el rango y el scroll no está completo
    if (!cardFlipped && !isScrollComplete) {
      setActiveCardIndex(-1);
      resetAllCards();
    }
  }, [isScrollComplete, isMobile]);

  // Función para voltear una tarjeta específica
  const flipCard = (item, shouldFlip) => {
    const shadowBg = item.querySelector('.shadow-item_bg');
    if (shadowBg) {
      shadowBg.style.transform = shouldFlip ? 'rotateY(180deg)' : 'rotateY(0deg)';
    }
    
    // Agregar o quitar clase active
    if (shouldFlip) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  };

  // Resetear todas las tarjetas
  const resetAllCards = () => {
    itemRefs.current.forEach((item, index) => {
      if (index === 0 || !item) return; // Saltar el título
      flipCard(item, false);
    });
  };

  // Voltear las últimas tarjetas cuando el scroll termina
  const flipLastCards = () => {
    const totalCards = itemRefs.current.length - 1; // Excluir título
    const lastCardsToFlip = isMobile ? 1 : 2; // En móvil solo voltear la última
    
    // Voltear las últimas tarjetas
    for (let i = totalCards; i > totalCards - lastCardsToFlip; i--) {
      if (i > 0 && itemRefs.current[i]) {
        flipCard(itemRefs.current[i], true);
        setActiveCardIndex(i);
      }
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    const scrollContainer = scrollContainerRef.current;
    
    if (!section || !scrollContainer) return;

    const handleScroll = () => {
      const sectionRect = section.getBoundingClientRect();
      const sectionHeight = section.offsetHeight;
      const viewportHeight = window.innerHeight;
      
      // Calcular progreso del scroll (0 a 1)
      let progress = -sectionRect.top / (sectionHeight - viewportHeight);
      progress = Math.max(0, Math.min(1, progress));
      
      // Verificar si el scroll está completo (95% o más)
      const scrollComplete = progress >= 0.95;
      setIsScrollComplete(scrollComplete);
      
      // Calcular el desplazamiento máximo
      const containerWidth = scrollContainer.scrollWidth;
      const viewportWidth = window.innerWidth;
      const maxScroll = containerWidth - viewportWidth;
      
      // Aplicar transformación
      const translateX = -maxScroll * progress;
      scrollContainer.style.transform = `translateX(${translateX}px)`;

      // Si el scroll está completo, voltear las últimas tarjetas
      if (scrollComplete) {
        flipLastCards();
      } else {
        // Si no está completo, verificar tarjetas visibles normalmente
        checkVisibleCards();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    
    // Ejecutar al montar
    handleScroll();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [checkVisibleCards, isMobile]);

  // Manejar hover manual
  const handleMouseEnter = (index) => {
    if (index !== activeCardIndex && index !== 0 && !isScrollComplete) {
      const item = itemRefs.current[index];
      if (item) {
        flipCard(item, true);
      }
    }
  };

  const handleMouseLeave = (index) => {
    if (index !== activeCardIndex && index !== 0 && !isScrollComplete) {
      const item = itemRefs.current[index];
      if (item) {
        flipCard(item, false);
      }
    }
  };

  // Manejar touch para móviles
  const handleTouchStart = (index) => {
    if (isMobile && index !== 0 && index !== activeCardIndex) {
      const item = itemRefs.current[index];
      if (item) {
        // Si la tarjeta no está activa, voltearla
        const shadowBg = item.querySelector('.shadow-item_bg');
        if (shadowBg && shadowBg.style.transform !== 'rotateY(180deg)') {
          flipCard(item, true);
          setActiveCardIndex(index);
        }
      }
    }
  };

  // Función para agregar referencia a los items
  const addToRefs = (el, index) => {
    if (el && !itemRefs.current.includes(el)) {
      itemRefs.current[index] = el;
    }
  };

  return (
    <div className='base-scroll_x' ref={sectionRef} id='base-scroll'>
      <div className='content-scroll_x'>
        <div className={`desplace-scroll_x ${isMobile ? 'mobile' : 'desktop'}`} ref={scrollContainerRef}>
          
          {/* Título (índice 0) */}
          <div 
            className="item-scroll title"
            ref={(el) => addToRefs(el, 0)}
          >
            <div>
              <h2>Nuestros</h2>
              <h2 className="text-red">Servicios</h2>
              <p>{isMobile ? 'Toca para explorar' : 'Desliza para explorar'}</p>
            </div>
          </div>

          {/* Mecánica (índice 1) */}
          <div 
            className="item-scroll motor"
            ref={(el) => addToRefs(el, 1)}
            onMouseEnter={() => handleMouseEnter(1)}
            onMouseLeave={() => handleMouseLeave(1)}
            onTouchStart={() => handleTouchStart(1)}
          >
            <div className="shadow-item_bg">
              <div className='front-item'>
                <h3>Mecánica</h3>
                <div className="card-indicator">
                  <span>↻</span>
                </div>
              </div>
              <div className='back-item'>
                <h3>Mecánica Especializada</h3>
                <p>Reparación y ajuste de motores de alta cilindrada. Diagnóstico computarizado.</p>
                <ul className="service-list">
                  <li>Reparación de motor</li>
                  <li>Ajuste de válvulas</li>
                  <li>Anillado de motor</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Electricidad (índice 2) */}
          <div 
            className="item-scroll electricidad"
            ref={(el) => addToRefs(el, 2)}
            onMouseEnter={() => handleMouseEnter(2)}
            onMouseLeave={() => handleMouseLeave(2)}
            onTouchStart={() => handleTouchStart(2)}
          >
            <div className="shadow-item_bg">
              <div className='front-item'>
                <h3>Electricidad</h3>
                <div className="card-indicator">
                  <span>↻</span>
                </div>
              </div>
              <div className='back-item'>
                <h3>Sistema Eléctrico</h3>
                <p>Diagnóstico y reparación de sistemas eléctricos, arneses y componentes.</p>
                <ul className="service-list">
                  <li>Sistema de arranque</li>
                  <li>Arneses eléctricos</li>
                  <li>Adaptaciones de componentes eléctricos</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Suspensión (índice 3) */}
          <div 
            className="item-scroll caucho"
            ref={(el) => addToRefs(el, 3)}
            onMouseEnter={() => handleMouseEnter(3)}
            onMouseLeave={() => handleMouseLeave(3)}
            onTouchStart={() => handleTouchStart(3)}
          >
            <div className="shadow-item_bg">
              <div className='front-item'>
                <h3>Suspensión y Frenos</h3>
                <div className="card-indicator">
                  <span>↻</span>
                </div>
              </div>
              <div className='back-item'>
                <h3>Tren Delantero</h3>
                <p>Calibración, cambio de retenedores y mantenimiento de suspensión.</p>
                <ul className="service-list">
                  <li>Calibración</li>
                  <li>Cambio de pastillas</li>
                  <li>Cambio de bandas</li>
                  <li>Frenos ABS</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Mantenimiento (índice 4) */}
          <div 
            className="item-scroll mantenimiento"
            ref={(el) => addToRefs(el, 4)}
            onMouseEnter={() => handleMouseEnter(4)}
            onMouseLeave={() => handleMouseLeave(4)}
            onTouchStart={() => handleTouchStart(4)}
          >
            <div className="shadow-item_bg">
              <div className='front-item'>
                <h3>Mantenimiento</h3>
                <div className="card-indicator">
                  <span>↻</span>
                </div>
              </div>
              <div className='back-item'>
                <h3>Mantenimiento General</h3>
                <p>Servicio completo para tu motocicleta. Cambios de aceite, filtros y más.</p>
                <ul className="service-list">
                  <li>Cambio de aceite</li>
                  <li>Filtros</li>
                  <li>Revisión general</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="scroll-spacer"></div>
        </div>
      </div>
    </div>
  );
};

export default ScrollX;