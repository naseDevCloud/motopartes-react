import '../../styles/products/itemProduct.css'
import { Link } from 'react-router-dom'
import { URL_IMG } from '../../services/api'

const ItemProduct = ({ product }) => {
    const tieneDescuento = product.tiene_descuento;
    const precioActual = product.precio_actual || product.precio_producto;

    return (
        <div className='detail-item_product'>
            <Link to={`/tienda/producto/${product.slug_producto}`} className='link-item_product'>
                <div className="img-item_product">
                    <img src={`${URL_IMG}${product.image_producto}`} alt="" />
                    {/* ✅ Badge de descuento */}
                    {tieneDescuento && (
                        <span className="badge-descuento">-{product.porcentaje_descuento}%</span>
                    )}
                </div>
                <div className="details-item_product">
                    <h4 className='title-product'>{product.nombre_producto}</h4>
                    
                    {/* ✅ Precios con descuento */}
                    {tieneDescuento ? (
                        <div className="precios-container"> 
                            <h5 className='price-product original'>
                                USD <span>${parseFloat(product.precio_producto).toFixed(2)}</span>
                            </h5>
                            <h5 className='price-product '>
                               Precio:  USD <span className='oferta'>${parseFloat(precioActual).toFixed(2)}</span>
                            </h5>
                        </div>
                    ) : (
                        <h5 className='price-product'>
                            Precio: USD <span>${parseFloat(precioActual).toFixed(2)}</span>
                        </h5>
                    )}
                </div>
            </Link>
        </div>
    )
}

export default ItemProduct