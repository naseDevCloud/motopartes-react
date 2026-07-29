import { Link } from 'react-router-dom'
import { URL_IMG } from '../../../endpoint/api'

const ItemRelated = ({ item }) => {
    const tieneDescuento = item.tiene_descuento;
    const precioActual = item.precio_actual || item.precio_producto;

    return (
        <div className='related-item_product'>
            <Link to={`/tienda/producto/${item.slug_producto}`} className='link-item_product'>
                <div className="img-item_related">
                    <img src={`${URL_IMG}${item.image_producto}`} alt="" />
                    {tieneDescuento && (
                        <span className="badge-descuento">-{item.porcentaje_descuento}%</span>
                    )}
                </div>
                <div className="details-item_related">
                    <h4 className='title-related_item'>{item.nombre_producto}</h4>
                    {tieneDescuento ? (
                        <div className="precios-container">
                            <h5 className='price-product original'>
                                USD <span>${parseFloat(item.precio_producto).toFixed(2)}</span>
                            </h5>
                            <h5 className='price-product'>
                                USD <span className='oferta'>${parseFloat(precioActual).toFixed(2)}</span>
                            </h5>
                        </div>
                    ) : (
                        <h5 className='price-related_item'>
                             USD <span>${parseFloat(precioActual).toFixed(2)}</span>
                        </h5>
                    )}
                </div>
            </Link>
        </div>
    )
}

export default ItemRelated