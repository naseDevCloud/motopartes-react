import ContainerProducts from "./ContainerProducts"
import PlaceHolderContainerProducts from "./PlaceHolderContainerProducts"
import { useEffect, useState } from "react"
import { randomValue } from "../../hooks/GenerateCartCode"
import './allProducts.css'

const AllProducts = () => {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Solo para mostrar el placeholder inicial
        const timer = setTimeout(() => {
            setLoading(false);
        }, 500);
        
        return () => clearTimeout(timer);
    }, []);
    
    useEffect(()=>{
    if(localStorage.getItem('cart_code')===null){
      localStorage.setItem('cart_code',randomValue)
    }
  },[])

    return (
        <section className='section-all_products'>
            {loading && <PlaceHolderContainerProducts />}
            {!loading && <ContainerProducts />}
        </section>
    );
}

export default AllProducts;