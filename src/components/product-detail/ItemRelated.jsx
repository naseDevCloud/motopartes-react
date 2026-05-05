import { Link } from 'react-router-dom'
import { BASE_URL } from '../../../endpoint/api'

const ItemRelated = ({item}) => {

 
  return(
    <div className='related-item_product'>
      <Link to={`/tienda/producto/${item.slug_producto}`} className='link-item_product'>
        <div className="img-item_related">
            <img src={`${BASE_URL}${item.image_producto}`} alt="" />
        </div>
        <div className="details-item_product">
            <h4 className='title-related_item'>{item.nombre_producto}</h4>
            <h5 className='price-related_item'>Precio: $<span>{item.precio_producto}</span></h5>
            

            
        </div>
      </Link>
    </div>
  )
}

export default ItemRelated