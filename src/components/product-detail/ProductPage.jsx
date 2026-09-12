// src/components/product-detail/ProductPage.jsx

import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from 'react';
import api from "../../services/api";
import { URL_IMG } from "../../services/api";
import RelatedProducts from "./RelatedProducts";
import '../../styles/product-detail/productpage.css';
import '../../styles/product-detail/itemRelated.css';
import '../../styles/product-detail/relatedProducts.css';
import PlaceHolderProduct from "./PlaceHolderProduct";
import { toast } from "react-toastify";
import useCartData from "../../hooks/useCartData"; 

const ProductPage = ({ setNumCartItems }) => {
    const navigate = useNavigate();
    const { slug } = useParams();
    const [product, setProduct] = useState({});
    const [relatedCategory, setRelatedCategory] = useState([]);
    const [relatedMoto, setRelatedMoto] = useState([]);
    const [loading, setLoading] = useState(true);
    const [inCart, setInCart] = useState(false);
    const cart_code = localStorage.getItem('cart_code');
    const [cantidad, setCantidad] = useState(1);
    
    // ✅ Refs para los details excluyentes
    const motosDetailsRef = useRef(null);
    const descripcionDetailsRef = useRef(null);

    const { refreshCart } = useCartData();

    useEffect(() => {
        if (product.id) {
            api.get(`/product_in_cart?cart_code=${cart_code}&product_id=${product.id}`)
                .then(res => setInCart(res.data.product_in_cart))
                .catch(err => console.log(err.message));
        }
    }, [cart_code, product.id, inCart]);

    const add_item = async () => {
        try {
            await api.post('/add_producto/', {
                cart_code,
                product_id: product.id,
                cantidad,
            });
            setNumCartItems(curr => curr + cantidad);
            await refreshCart();
            setInCart(true);
            toast.success(`Se han agregado ${cantidad} artículos al carrito`);
        } catch (err) {
            toast.error(`Error: ${err.message}`);
        }
    };

    useEffect(() => {
        api.get(`/producto-detallado/${slug}`)
            .then(res => {
                setProduct(res.data.data);
                setRelatedCategory(res.data.productos_relacionados_cat);
                setRelatedMoto(res.data.productos_relacionados_mot);
                setLoading(false);
            })
            .catch(err => {
                toast.error(`Error: ${err.message}`);
                navigate('error-product/');
            });
    }, [slug]);

    // ✅ Comportamiento excluyente de los details
    useEffect(() => {
        const motosDetails = motosDetailsRef.current;
        const descripcionDetails = descripcionDetailsRef.current;
        
        if (!motosDetails || !descripcionDetails) return;
        
        const handleMotosToggle = () => {
            if (motosDetails.open && descripcionDetails) {
                descripcionDetails.open = false;
            }
        };
        
        const handleDescripcionToggle = () => {
            if (descripcionDetails.open && motosDetails) {
                motosDetails.open = false;
            }
        };
        
        motosDetails.addEventListener('toggle', handleMotosToggle);
        descripcionDetails.addEventListener('toggle', handleDescripcionToggle);
        
        return () => {
            motosDetails.removeEventListener('toggle', handleMotosToggle);
            descripcionDetails.removeEventListener('toggle', handleDescripcionToggle);
        };
    }, [loading]);

    if (loading) return <PlaceHolderProduct />;

    const motosNombres = product.motos_compatibles;

    return (
        <section className="container-product_detail">
            <div className="image-product">
                <img src={`${URL_IMG}${product.image_producto}`} alt={product.nombre_producto} />
            </div>

            <div className="content-product_detail">
                <span className="category-product">{product.categoria_nombre}</span>
                <h3 className="title-product">{product.nombre_producto}</h3>

                {/* Motos Compatibles */}
                {motosNombres && motosNombres.length > 0 && (
                    <details className="detalle-info_producto" ref={motosDetailsRef}>
                        <summary className="summary-info">
                            Motos Compatibles
                        </summary>
                        <div className="details-content">
                            <ul className="lista-items">
                                {motosNombres.map((moto, index) => (
                                    <li key={index} className="item-lista">
                                        {moto.nombre_completo}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </details>
                )}

                {/* Descripción */}
                {product.descripcion_producto && (
                    <details className="detalle-info_producto" ref={descripcionDetailsRef}>
                        <summary className="summary-info">
                            Descripción del Producto
                        </summary>
                        <div className="details-content">
                            <p className="descripcion-texto">
                                {product.descripcion_producto}
                            </p>
                        </div>
                    </details>
                )}
            </div>

            <div className="container-add">
                {/* ✅ Precios con badge efectivo */}
                {product.tiene_oferta ? (
                    <div className="precios-detalle">
                        <span className="price-original-detalle">
                            USD ${parseFloat(product.precio_producto).toFixed(2)}
                        </span>
                        <div className="precio-actual-row">
                            <span className="price-oferta-detalle">
                                Precio: USD ${parseFloat(product.precio_actual).toFixed(2)}
                            </span>
                            {product.tiene_oferta_efectivo && (
                                <span className="badge-efectivo-inline">💵 SOLO EFECTIVO</span>
                            )}
                        </div>
                        <span className="ahorro-detalle">
                            Ahorras ${parseFloat(product.ahorro).toFixed(2)} ({product.porcentaje_descuento}% OFF)
                        </span>
                    </div>
                ) : (
                    <span className="price-product">{`Precio: ${product.precio_formateado}`}</span>
                )}

                <div className="button-add">
                    <input 
                        type="number" 
                        min={1} 
                        className="input-product_detail" 
                        value={cantidad} 
                        onChange={(e) => setCantidad(parseInt(e.target.value) || 1)}
                    />
                    <button className="add-product_cart" onClick={add_item} disabled={inCart}>
                        {inCart ? 'Agregado al carrito' : 'Agregar al carrito'}
                    </button>
                </div>
            </div>

            {!!relatedCategory.length && (
                <div className="container-product primary">
                    <h3 className="title-related_product">Otros productos de la misma categoría.</h3>
                    <RelatedProducts classDiv={'productos-relacionados categoria'} products={relatedCategory} />
                </div>
            )}

            {!!relatedMoto.length && (
                <div className="container-product secundary">
                    <h3 className="title-related_product">Otros productos compatibles con tu moto.</h3>
                    <RelatedProducts classDiv={'otros-productos moto'} products={relatedMoto} />
                </div>
            )}
        </section>
    )
}

export default ProductPage;