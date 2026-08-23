import ContainerProducts from "./ContainerProducts"
import PlaceHolderContainerProducts from "./PlaceHolderContainerProducts"
import { useEffect, useState } from "react"
import { useCartCode } from "../../hooks/GenerateCartCode.js"
import '../../styles/products/allProducts.css'

const AllProducts = () => {
    const [loading, setLoading] = useState(true);
    const { 
        cartCode, 
        getOrCreateCartCode 
    } = useCartCode();

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 500);
        
        return () => clearTimeout(timer);
    }, []);
    
    // ✅ SOLO generar código si no existe en localStorage
    useEffect(() => {
        const existingCode = localStorage.getItem('cart_code');
        
        if (!existingCode) {
            // Solo crear nuevo si no hay código guardado
            getOrCreateCartCode().then(code => {
                console.log('✅ Nuevo código de carrito:', code);
            }).catch(error => {
                console.error('❌ Error:', error);
            });
        } else {
            console.log('✅ Usando código existente:', existingCode);
        }
    }, []); // ✅ SOLO se ejecuta al montar el componente

    return (
        <section className='section-all_products'>
            {loading && <PlaceHolderContainerProducts />}
            {!loading && <ContainerProducts />}
        </section>
    );
}

export default AllProducts;