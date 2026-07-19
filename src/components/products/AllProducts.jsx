import ContainerProducts from "./ContainerProducts"
import PlaceHolderContainerProducts from "./PlaceHolderContainerProducts"
import { useEffect, useState } from "react"
import { useCartCode } from "../../hooks/GenerateCartCode.js"
import './allProducts.css'

const AllProducts = () => {
    const [loading, setLoading] = useState(true);
    const { 
        cartCode, 
        isLoading: cartLoading, 
        error: cartError,
        getOrCreateCartCode 
    } = useCartCode();

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 500);
        
        return () => clearTimeout(timer);
    }, []);
    
    useEffect(() => {
        const initializeCart = async () => {
            try {
                const code = await getOrCreateCartCode();
                console.log('✅ Código de carrito inicializado:', code);
            } catch (error) {
                console.error('❌ Error al inicializar carrito:', error);
            }
        };

        initializeCart();
    }, [getOrCreateCartCode]);

    return (
        <section className='section-all_products'>
            {loading && <PlaceHolderContainerProducts />}
            {!loading && <ContainerProducts cartCode={cartCode} />}
        </section>
    );
}

export default AllProducts;