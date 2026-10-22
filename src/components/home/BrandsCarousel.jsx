import React from 'react';
import '../../styles/home/brandsCarousel.css';

/**
 * Lista de marcas (solo efecto visual, sin navegación).
 * Reemplaza `logo` por la ruta real de tus PNG.
 */
const BRANDS = [
  { name: 'Ipone',         logo: '/brands/ipone.png' },
  { name: 'Motul',    logo: '/brands/motul.png' },
  { name: 'LS2',      logo: '/brands/ls2.png' },
  { name: 'Coocase',   logo: '/brands/coocase.png' },
  { name: 'Edge',     logo: '/brands/edge.png' },
  { name: 'Hasaki',    logo: '/brands/hasaki.png' },
  { name: 'Senfineco',  logo: '/brands/senfineco.png' },
  { name: 'V35',     logo: '/brands/v35.png' },
  { name: 'SolParts',     logo: '/brands/solparts.png' },
  { name: 'Givi', logo: '/brands/givi.png' },
  
];

const BrandsCarousel = () => {
  /**
   * Renderiza la lista de marcas.
   * `isClone` sirve solo para accesibilidad (evitar repetir alt en lectores de pantalla).
   */
  const renderBrands = (isClone) =>
    BRANDS.map((brand, index) => (
      <div
        key={`${isClone ? 'clone' : 'main'}-${index}`}
        className="brands-carousel__item"
        title={brand.name}
      >
        <div
          className="brands-carousel__logo-float"
          style={{ animationDelay: `${-index * 0.2}s` }}
        >
          <img
            src={brand.logo}
            alt={isClone ? '' : brand.name}
            loading="lazy"
            draggable="false"
            className="brands-carousel__logo"
          />
        </div>
      </div>
    ));

  return (
    <section className="brands-carousel" aria-label="Marcas con las que trabajamos">
    
      {/* Contenedor del carrusel con fades laterales */}
      <div className="brands-carousel__wrapper">
        <div className="brands-carousel__fade brands-carousel__fade--left" aria-hidden="true" />
        <div className="brands-carousel__fade brands-carousel__fade--right" aria-hidden="true" />

        <div className="brands-carousel__viewport">
          {/* Pista 1 (visible) */}
          <div className="brands-carousel__track">
            {renderBrands(false)}
          </div>
          {/* Pista 2 (duplicada) — el truco para el loop infinito real */}
          <div className="brands-carousel__track" aria-hidden="true">
            {renderBrands(true)}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BrandsCarousel;