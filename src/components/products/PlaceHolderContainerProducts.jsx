import '../../styles/products/containerProducts.css'
import PlaceHolderItem from "./PlaceHolderItem";

const PlaceHolderContainerProducts = () => {

    const placeNumbers = [...Array(16).keys()].slice(0);

  return (
    <>
      <div className="container-filter_product placeholder" aria-hidden="true">
        
      </div>
      <div className="base-container_product">
        <div className="container-all_product">

          {placeNumbers.map(num => <PlaceHolderItem key={num}/>)}

        </div>
      </div>
    </>
  )
}

export default PlaceHolderContainerProducts
