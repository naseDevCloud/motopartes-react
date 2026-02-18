import './containerProducts.css'
import ItemProduct from './ItemProduct'


const ContainerProducts = ({products}) => {
  return (
    <>
      <div className="container-filter_product">

      </div>
      <div className="container-all_product">

        {products && products.map(product=>(
          <ItemProduct key={product.id} product={product}/>
        ))}

          
          
          

      </div>
    </>
  )
}

export default ContainerProducts