import ContainerProducts from "./ContainerProducts"
import PlaceHolderContainerProducts from "./placeholderContainerProducts"
import { useEffect,useState } from "react"
import api from "../../../endpoint/api"
import './allProducts.css'

const AllProducts = () => {
    let [productAll, setProductAll] = useState([]);
    const [loading, setLoading]=useState(false);


    useEffect(()=>{
        setLoading(true);
        api.get('tienda/productos_total/')
        .then((res)=>{
            console.log(res.data);
            setProductAll(res.data);
            setLoading(false);
            
        })
        .catch((err)=>{
            console.log(err.message);
            setLoading(false);
        })

    },[])
    console.log(productAll)

  return (
    <section className='container-all_product'>
        

        {loading && <PlaceHolderContainerProducts/>}
        {loading || <ContainerProducts products={productAll}/>}
        

    </section>
  )
}

export default AllProducts