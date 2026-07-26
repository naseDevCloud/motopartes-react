import './itemProduct.css'
import { Link } from 'react-router-dom'
import { BASE_URL,URL_IMG } from '../../../endpoint/api'

const ItemProduct = ({product}) => {
  return (
    <div className='detail-item_product'>
      <Link to={`/tienda/producto/${product.slug_producto}`} className='link-item_product'>
        <div className="img-item_product">
            <img src={`${URL_IMG}${product.image_producto}`} alt="" />
        </div>
        <div className="details-item_product">
            <h4 className='title-product'>{product.nombre_producto}</h4>
            <h5 className='price-product'>Precio: $<span>{product.precio_producto}</span></h5>
            

            
        </div>
      </Link>
    </div>
  )
}

export default ItemProduct