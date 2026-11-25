// src/components/products/ItemProduct.jsx

import '../../styles/products/itemProduct.css';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../../services/api';


const DEFAULT_IMAGE = '/default_product/producto-default.jpg';


const ItemProduct = ({ product }) => {
    const tieneOfertaBs = product.tiene_oferta_bs;
    const tieneOfertaUsd = product.tiene_oferta_usd;
    const tieneOferta = product.tiene_oferta;

    const precioNormal = parseFloat(product.precio_producto || 0);
    const precioOfertaBs = tieneOfertaBs ? parseFloat(product.precio_oferta_bs || 0) : null;
    const precioOfertaUsd = tieneOfertaUsd ? parseFloat(product.precio_oferta_usd || 0) : null;

    const getMejorPrecio = () => {
        const precios = [];
        if (precioOfertaBs && !isNaN(precioOfertaBs)) precios.push(precioOfertaBs);
        if (precioOfertaUsd && !isNaN(precioOfertaUsd)) precios.push(precioOfertaUsd);
        return precios.length > 0 ? Math.min(...precios) : precioNormal;
    };

    const mejorPrecio = getMejorPrecio();
    const porcentaje = product.porcentaje_descuento || 0;

    // ✅ LÓGICA: Buscar imagen en variantes o usar la por defecto
    const getImagenCatalogo = () => {
        if (product.image_producto) return getImageUrl(product.image_producto);
        if (product.variantes && product.variantes.length > 0) {
            const varianteConImagen = product.variantes.find(v => v.imagen);
            if (varianteConImagen) return getImageUrl(varianteConImagen.imagen);
        }
        return DEFAULT_IMAGE;
    };

    // "Desde" solo se muestra cuando la oferta es en efectivo USD,
    // igual que el comportamiento original de la tarjeta.
    const mostrarDesde = Boolean(tieneOferta && tieneOfertaUsd);

    const renderPrecios = () => {
        if (!tieneOferta) {
            return (
                <div className="product-card__pricing">
                    <span className="product-card__price-label">Precio</span>
                    <p className="product-card__price-row">
                        <span className="product-card__currency">USD</span>
                        <span className="product-card__price">${precioNormal.toFixed(2)}</span>
                    </p>
                </div>
            );
        }

        return (
            <div className="product-card__pricing">
                <p className="product-card__price-row product-card__price-row--original">
                    <span className="product-card__currency">USD</span>
                    <span className="product-card__price-old">${precioNormal.toFixed(2)}</span>
                </p>

                <p className="product-card__price-row">
                    {mostrarDesde && (
                        <span className="product-card__price-prefix">Desde</span>
                    )}
                    <span className="product-card__currency">USD</span>
                    <span className="product-card__price product-card__price--offer">
                        ${mejorPrecio.toFixed(2)}
                    </span>
                </p>
            </div>
        );
    };

    return (
        <article className="detail-item_product">
            <Link
                to={`/tienda/producto/${product.slug_producto}`}
                className="link-item_product product-card__link"
            >
                <div className="img-item_product">
                    <img
                        src={getImagenCatalogo()}
                        alt={product.nombre_producto}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                    />

                    <div className="product-card__badges">
                        {tieneOferta && porcentaje > 0 && (
                            <span className="badge-descuento">-{porcentaje}%</span>
                        )}

                        {tieneOfertaUsd && (
                            <span className="badge-efectivo-imagen">
                                <span className="badge-efectivo-imagen__icon" aria-hidden="true">💵</span>
                                Efectivo
                            </span>
                        )}
                    </div>
                </div>

                <div className="details-item_product">
                    <h4 className="title-product">{product.nombre_producto}</h4>

                    {renderPrecios()}
                </div>

                <span className="product-card__cta" aria-hidden="true">
                    Ver producto
                    <span className="product-card__cta-arrow">→</span>
                </span>
            </Link>
        </article>
    );
};

export default ItemProduct;
