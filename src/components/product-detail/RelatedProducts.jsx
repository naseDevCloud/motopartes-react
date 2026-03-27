
import ItemRelated from './ItemRelated'
const RelatedProducts = ({products, classDiv}) => {
  return ( 
    <div className={classDiv}>
      {products.map(item=> (
        <ItemRelated key={item.id} item={item}/>
      ))}
    </div>
  )
}

export default RelatedProducts