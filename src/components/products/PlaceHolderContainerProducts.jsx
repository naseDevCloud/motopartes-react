import './containerProducts.css'
import PlaceHolderItem from "./PlaceHolderItem";

const PlaceHolderContainerProducts = () => {

    const placeNumbers = [...Array(12).keys()].slice(0);

  return (
    <>
      <div className="container-filter_product placeholder">

      </div>
      <div className="container-all_product">

          
        {placeNumbers.map(num => <PlaceHolderItem key={num}/>)}

      </div>
    </>
  )
}

export default PlaceHolderContainerProducts