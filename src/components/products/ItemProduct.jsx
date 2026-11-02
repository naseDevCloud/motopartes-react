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

    return (
        <div className='detail-item_product'>
            <Link to={`/tienda/producto/${product.slug_producto}`} className='link-item_product'>
                <div className="img-item_product">
                    <img 
                        src={getImagenCatalogo()} 
                        alt={product.nombre_producto} 
                        onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                    />

                    {tieneOferta && porcentaje > 0 && (
                        <span className="badge-descuento">-{porcentaje}%</span>
                    )}

                    {tieneOfertaUsd && (
                        <span className="badge-efectivo-imagen">💵 Efectivo</span>
                    )}
                </div>

                <div className="details-item_product">
                    <h4 className='title-product'>{product.nombre_producto}</h4>

                    {tieneOferta ? (
                        <div className="precios-container">
                            {tieneOfertaBs && !tieneOfertaUsd && (
                                <>
                                    <h5 className='price-product original'>
                                        USD <span>${precioNormal.toFixed(2)}</span>
                                    </h5>
                                    <h5 className='price-product'>
                                        USD <span className='oferta'>${mejorPrecio.toFixed(2)}</span>
                                    </h5>
                                </>
                            )}

                            {tieneOfertaUsd && !tieneOfertaBs && (
                                <>
                                    <h5 className='price-product'>
                                        USD <span>${precioNormal.toFixed(2)}</span>
                                    </h5>
                                    <h5 className='price-product desde'>
                                        Desde USD <span className='oferta'>${mejorPrecio.toFixed(2)}</span>
                                    </h5>
                                </>
                            )}

                            {tieneOfertaBs && tieneOfertaUsd && (
                                <>
                                    <h5 className='price-product original'>
                                        USD <span>${precioNormal.toFixed(2)}</span>
                                    </h5>
                                    <h5 className='price-product desde'>
                                        Desde USD <span className='oferta'>${mejorPrecio.toFixed(2)}</span>
                                    </h5>
                                </>
                            )}
                        </div>
                    ) : (
                        <h5 className='price-product'>
                            Precio: USD <span>${precioNormal.toFixed(2)}</span>
                        </h5>
                    )}
                </div>
            </Link>
        </div>
    );
};

export default ItemProduct;