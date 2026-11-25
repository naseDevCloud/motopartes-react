// src/components/product-detail/ItemRelated.jsx

import { Link } from 'react-router-dom';
import { getImageUrl } from '../../services/api';

const DEFAULT_IMAGE = '/default_product/producto-default.jpg';


const ItemRelated = ({ item }) => {
    const tieneOfertaBs = item.tiene_oferta_bs;
    const tieneOfertaUsd = item.tiene_oferta_usd;
    const tieneOferta = item.tiene_oferta;

    const precioNormal = parseFloat(item.precio_producto || 0);
    const precioOfertaBs = tieneOfertaBs ? parseFloat(item.precio_oferta_bs || 0) : null;
    const precioOfertaUsd = tieneOfertaUsd ? parseFloat(item.precio_oferta_usd || 0) : null;

    const getMejorPrecio = () => {
        const precios = [];
        if (precioOfertaBs && !isNaN(precioOfertaBs)) precios.push(precioOfertaBs);
        if (precioOfertaUsd && !isNaN(precioOfertaUsd)) precios.push(precioOfertaUsd);
        return precios.length > 0 ? Math.min(...precios) : precioNormal;
    };

    const mejorPrecio = getMejorPrecio();
    const porcentaje = item.porcentaje_descuento || 0;

    // ✅ LÓGICA: Buscar imagen en variantes o usar la por defecto
    const getImagenRelacionado = () => {
        if (item.image_producto) return getImageUrl(item.image_producto);
        if (item.variantes && item.variantes.length > 0) {
            const varianteConImagen = item.variantes.find(v => v.imagen);
            if (varianteConImagen) return getImageUrl(varianteConImagen.imagen);
        }
        return DEFAULT_IMAGE;
    };

    return (
        <div className='related-item_product'>
            <Link to={`/tienda/producto/${item.slug_producto}`} className='link-item_product'>
                <div className="img-item_related">
                    <img 
                        src={getImagenRelacionado()} 
                        alt={item.nombre_producto} 
                        loading="lazy"
                        decoding="async"
                        onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                    />

                    {tieneOferta && porcentaje > 0 && (
                        <span className="badge-descuento">-{porcentaje}%</span>
                    )}

                    {tieneOfertaUsd && (
                        <span className="badge-efectivo-imagen">💵 Efectivo</span>
                    )}
                </div>

                <div className="details-item_related">
                    <h4 className='title-related_item'>{item.nombre_producto}</h4>

                    {tieneOferta ? (
                        <div className="precios-container_related">
                            {tieneOfertaBs && !tieneOfertaUsd && (
                                <>
                                    <h5 className='price-related_item original'>
                                        USD <span>${precioNormal.toFixed(2)}</span>
                                    </h5>
                                    <h5 className='price-related_item'>
                                        USD <span className='oferta'>${mejorPrecio.toFixed(2)}</span>
                                    </h5>
                                </>
                            )}

                            {tieneOfertaUsd && !tieneOfertaBs && (
                                <>
                                    <h5 className='price-related_item'>
                                        USD <span>${precioNormal.toFixed(2)}</span>
                                    </h5>
                                    <h5 className='price-related_item desde'>
                                        Desde USD <span className='oferta'>${mejorPrecio.toFixed(2)}</span>
                                    </h5>
                                </>
                            )}

                            {tieneOfertaBs && tieneOfertaUsd && (
                                <>
                                    <h5 className='price-related_item original'>
                                        USD <span>${precioNormal.toFixed(2)}</span>
                                    </h5>
                                    <h5 className='price-related_item desde'>
                                        Desde USD <span className='oferta'>${mejorPrecio.toFixed(2)}</span>
                                    </h5>
                                </>
                            )}
                        </div>
                    ) : (
                        <h5 className='price-related_item'>
                            USD <span>${precioNormal.toFixed(2)}</span>
                        </h5>
                    )}
                </div>
            </Link>
        </div>
    );
};

export default ItemRelated;