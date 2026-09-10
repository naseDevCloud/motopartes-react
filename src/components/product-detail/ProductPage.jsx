import { redirect, useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import {useState,useEffect} from 'react';
import api from "../../services/api";
import { BASE_URL, URL_IMG } from "../../services/api";
import RelatedProducts from "./RelatedProducts";
import '../../styles/product-detail/productpage.css';
import '../../styles/product-detail/relatedProducts.css';
import '../../styles/product-detail/itemRelated.css';
import PlaceHolderProduct from "./PlaceHolderProduct";
import { toast } from "react-toastify";
import useCartData from "../../hooks/useCartData"; 

const ProductPage = ({setNumCartItems}) => {

    const navigate = useNavigate();
    const {slug} = useParams();
    const [product, setProduct] = useState({});
    const [relatedCategory, setRelatedCategory]= useState([]);
    const [relatedMoto, setRelatedMoto]= useState([]);
    const [loading, setLoading]=useState(true);
    const [inCart, setInCart]=useState(false);
    const cart_code = localStorage.getItem('cart_code');
    const [cantidad, setCantidad] = useState(1)
    
    // 👇 OBTENER LA FUNCIÓN refreshCart
    const { refreshCart } = useCartData();

    useEffect(()=>{
        if(product.id){
            api.get(`/product_in_cart?cart_code=${cart_code}&product_id=${product.id}`)
            .then(res=>{
                console.log(res.data); 
                setInCart(res.data.product_in_cart);
            }).catch(err=>{
                console.log(err.message)
            })
        }
    },[cart_code,product.id, inCart])

    // 👇 FUNCIÓN ACTUALIZADA PARA AGREGAR AL CARRITO
    const add_item = async () => {  // 👈 Cambiar a async
        const newItem = {
            cart_code: cart_code,
            product_id: product.id,
            cantidad: cantidad,
        };

        try {
            const res = await api.post('/add_producto/', newItem);
            console.log(res.data);
            
            // Actualizar contador del navbar
            setNumCartItems(curr => curr + cantidad);
            
            // 👇 LO MÁS IMPORTANTE: REFRESCAR EL CARRITO
            await refreshCart();
            
            setInCart(true);
            toast.success(`Se han agregado ${cantidad} artículos al carrito exitosamente!`);
        } catch (err) {
            console.log(err.message);
            toast.error(`Error al intentar agregar producto: ${err.message}`);
        }
    };

    useEffect(()=>{
        api.get(`/producto-detallado/${slug}`)
        .then(res =>{
            setProduct(res.data.data);
            console.log(res.data)
            setRelatedCategory(res.data.productos_relacionados_cat);
            setRelatedMoto(res.data.productos_relacionados_mot);
            setLoading(false);
        })
        .catch(err =>{
            console.log(err.message);
            toast.error(`Error al buscar producto: ${err.message}`)
            navigate('error-product/')
        });
    },[slug]);

    if(loading){
        return <PlaceHolderProduct/>
    }

    const motosNombres = product.motos_compatibles;
    console.log('Motos compatibles:', motosNombres);

    return (
        <section className="container-product_detail">
            <div className="image-product">
                <img src={`${URL_IMG}${product.image_producto}`} alt="" />
            </div>

            <div className="content-product_detail">
                <span className="category-product">{`${product.categoria_nombre}`}</span>
                <h3 className="title-product">{product.nombre_producto}</h3>

                {motosNombres && motosNombres.length > 0 ? (
                    <details className="details-motos">
                        <summary className="summary-motos">
                             Motos Compatibles
                        </summary>
                        <div className="motos-lista">
                            <ul>
                                {motosNombres.map((moto, index) => (
                                    <li key={index} className="moto-item">
                                        {moto.nombre_completo}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </details>
                ) : (
                    <p className="details-product no-motos">
                        No hay motos compatibles registradas.
                    </p>
                )}
            
                
            </div>

            <div className="container-add">
                {/* ✅ Precios con descuento */}
                {product.tiene_descuento ? (
                    <div className="precios-detalle">
                        <span className="price-original-detalle">
                           USD ${parseFloat(product.precio_producto).toFixed(2)}
                        </span>
                        <span className="price-oferta-detalle">
                           Precio: USD ${parseFloat(product.precio_actual).toFixed(2)}
                        </span>
                        <span className="ahorro-detalle">
                            Ahorras ${parseFloat(product.ahorro).toFixed(2)} ({product.porcentaje_descuento}% OFF)
                        </span>
                    </div>
                ) : (
                    <span className="price-product">{`Precio: ${product.precio_formateado}`}</span>
                )}
                <div className="button-add">
                    <input 
                        type='number' 
                        min={1} 
                        name="cantidad" 
                        id="cantidad" 
                        className="input-product_detail" 
                        value={cantidad} 
                        onChange={(e)=>setCantidad(parseInt(e.target.value))}
                    />
                    <button className="add-product_cart" onClick={add_item} disabled={inCart}>
                        {inCart ? 'Agregado al carrito' : 'Agregar al carrito'}
                    </button>
                </div>
            </div>

            {!!relatedCategory.length?(
                <div className="container-product primary">
                    <h3 className="title-related_product">Otros productos de la misma categoría.</h3>
                    <RelatedProducts classDiv={'productos-relacionados categoria'} products={relatedCategory}/>
                </div>

            ):(
            <div style={{visibility:'hidden', display:'none'}}></div>)}

            {!!relatedMoto.length?(
                <div className="container-product secundary">
                    <h3 className="title-related_product">Otros productos compatibles con tu moto.</h3>
                    <RelatedProducts classDiv={'otros-productos moto'} products={relatedMoto}/>
                </div>):(
                    <div style={{visibility:'hidden', display:'none'}}></div>)}

            
        </section>
    )
}

export default ProductPage;