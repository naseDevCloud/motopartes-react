import './itemProduct.css'
import { BASE_URL } from '../../../endpoint/api'

const ItemProduct = ({product}) => {
  return (
    <div className='detail-item_product'>
        <div className="img-item_product">
            <img src={`${BASE_URL}${product.image_producto}`} alt="" />
        </div>
        <div className="details-item_product">
            <h4>{product.nombre_producto}</h4>
            <h5>{`Precio: $${product.precio_producto}`}</h5>
            

            
        </div>
    </div>
  )
}

export default ItemProduct