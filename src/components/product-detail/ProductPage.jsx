// src/components/product-detail/ProductPage.jsx

import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from 'react';
import api from "../../services/api";
import { getImageUrl } from "../../services/api";
import RelatedProducts from "./RelatedProducts";
import '../../styles/product-detail/productpage.css';
import '../../styles/product-detail/itemRelated.css';
import '../../styles/product-detail/relatedProducts.css';
import PlaceHolderProduct from "./PlaceHolderProduct";
import { toast } from "react-toastify";
import useCartData from "../../hooks/useCartData";
import { FaMoneyBillWave } from "react-icons/fa";

const DEFAULT_IMAGE = '/default_product/producto-default.jpg';

const ProductPage = ({ setNumCartItems }) => {
    const navigate = useNavigate();
    const { slug } = useParams();
    const [product, setProduct] = useState({});
    const [relatedCategory, setRelatedCategory] = useState([]);
    const [relatedMoto, setRelatedMoto] = useState([]);
    const [loading, setLoading] = useState(true);
    const [inCart, setInCart] = useState(false);
    const cart_code = localStorage.getItem('cart_code');
    const [cantidad, setCantidad] = useState("1");
    const [tipoPrecioElegido, setTipoPrecioElegido] = useState('normal');
    
    const [varianteSeleccionada, setVarianteSeleccionada] = useState(null);

    const motosDetailsRef = useRef(null);
    const descripcionDetailsRef = useRef(null);

    const { refreshCart } = useCartData();

    // ✅ 1. RESETEAR ESTADO CUANDO CAMBIA EL PRODUCTO (SLUG)
    useEffect(() => {
        setVarianteSeleccionada(null);
        setCantidad("1");
        setInCart(false);
        setLoading(true);
        setProduct({});
    }, [slug]);

    useEffect(() => {
        if (product.id && product.opciones_precio && product.opciones_precio.length > 0) {
            setTipoPrecioElegido(product.opciones_precio[0].tipo);
        }
    }, [product.id, product.opciones_precio]);

    // ✅ 2. AUTO-SELECCIÓN CORREGIDA
    useEffect(() => {
        if (!loading && product.id && !product.image_producto && product.variantes?.length > 0) {
            const primeraDisponible = product.variantes.find(v => v.disponible && v.imagen);
            if (primeraDisponible) {
                setVarianteSeleccionada(primeraDisponible);
            }
        }
    }, [loading, product.id, product.image_producto, product.variantes]);

    // ✅ 3. VERIFICAR SI EL PRODUCTO/CON VARIANTE ESTÁ EN EL CARRITO
    useEffect(() => {
        if (product.id) {
            // Construimos la URL con la variante actual (si existe)
            const varianteParam = varianteSeleccionada ? `&variante=${encodeURIComponent(varianteSeleccionada.nombre_variante)}` : '';
            api.get(`/product_in_cart?cart_code=${cart_code}&product_id=${product.id}${varianteParam}`)
                .then(res => setInCart(res.data.product_in_cart))
                .catch(err => console.log(err.message));
        }
    }, [cart_code, product.id, varianteSeleccionada]);

    // ✅ 4. LÓGICA DE IMAGEN CON FALLBACK A DEFAULT_IMAGE
    const getImagenAMostrar = () => {
        if (varianteSeleccionada && varianteSeleccionada.imagen) {
            return getImageUrl(varianteSeleccionada.imagen);
        }
        if (product.image_producto) {
            return getImageUrl(product.image_producto);
        }
        return DEFAULT_IMAGE;
    };

    const getPrecioAMostrar = () => {
        const opcionSeleccionada = product.opciones_precio?.find(o => o.tipo === tipoPrecioElegido) || product.opciones_precio?.[0];
        return opcionSeleccionada ? parseFloat(opcionSeleccionada.precio) : parseFloat(product.precio_producto || 0);
    };

    const add_item = async () => {
        const cantidadNumerica = parseInt(cantidad) || 1;
        try {
            await api.post('/add_producto/', {
                cart_code,
                product_id: product.id,
                cantidad: cantidadNumerica,
                tipo_precio_elegido: tipoPrecioElegido,
                variante: varianteSeleccionada ? varianteSeleccionada.nombre_variante : null,
            });
            setNumCartItems(curr => curr + cantidadNumerica);
            await refreshCart();
            setInCart(true);
            toast.success(`Se han agregado ${cantidadNumerica} artículos al carrito`);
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
    }, [slug, navigate]);

    useEffect(() => {
        const motosDetails = motosDetailsRef.current;
        const descripcionDetails = descripcionDetailsRef.current;
        if (!motosDetails || !descripcionDetails) return;
        const handleMotosToggle = () => { if (motosDetails.open && descripcionDetails) descripcionDetails.open = false; };
        const handleDescripcionToggle = () => { if (descripcionDetails.open && motosDetails) motosDetails.open = false; };
        motosDetails.addEventListener('toggle', handleMotosToggle);
        descripcionDetails.addEventListener('toggle', handleDescripcionToggle);
        return () => {
            motosDetails.removeEventListener('toggle', handleMotosToggle);
            descripcionDetails.removeEventListener('toggle', handleDescripcionToggle);
        };
    }, [loading]);

    if (loading) return <PlaceHolderProduct />;

    const motosNombres = product.motos_compatibles;
    const opciones = product.opciones_precio || [];
    const variantes = product.variantes || [];

    return (
        <section className="container-product_detail">
            <div className="image-product">
                <div className="main-image-container">
                    <img 
                        src={getImagenAMostrar()} 
                        alt={product.nombre_producto} 
                        onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                    />
                </div>
            </div>

            <div className="content-product_detail">
                <span className="category-product">{product.categoria_nombre}</span>
                <h3 className="title-product">{product.nombre_producto}</h3>
                
                {varianteSeleccionada && (
                    <p style={{ color: '#ff4949', fontWeight: 'bold', marginBottom: '1rem' }}>
                        Color/Modelo: {varianteSeleccionada.nombre_variante}
                    </p>
                )}
                
                {motosNombres && motosNombres.length > 0 && (
                    <details className="detalle-info_producto" ref={motosDetailsRef}>
                        <summary className="summary-info">Motos Compatibles</summary>
                        <div className="details-content">
                            <ul className="lista-items">
                                {motosNombres.map((moto, index) => (
                                    <li key={index} className="item-lista">{moto.nombre_completo}</li>
                                ))}
                            </ul>
                        </div>
                    </details>
                )}

                {product.descripcion_producto && (
                    <details className="detalle-info_producto" open={true} ref={descripcionDetailsRef}>
                        <summary className="summary-info" >
                            Descripción del Producto
                        </summary>
                        <div className="details-content">
                            <p className="descripcion-texto">{product.descripcion_producto}</p>
                        </div>
                    </details>
                )}
            </div>

            <div className="container-add">
                {variantes.length > 0 && (
                    <div className="variantes-selector">
                        <p className="selector-titulo">Selecciona el color/modelo:</p>
                        <div className="miniaturas-container">
                            
                            {product.image_producto && (
                                <div 
                                    className={`miniatura-wrapper ${varianteSeleccionada === null ? 'activa' : ''}`}
                                    onClick={() => setVarianteSeleccionada(null)}
                                    title="Imagen Principal"
                                >
                                    <img
                                        src={getImageUrl(product.image_producto)}
                                        alt="Principal"
                                        className="miniatura-img"
                                        loading="lazy"
                                        decoding="async"
                                        onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                                    />
                                </div>
                            )}
                            
                            {variantes.map((v) => (
                                <div 
                                    key={v.id}
                                    className={`miniatura-wrapper ${varianteSeleccionada?.id === v.id ? 'activa' : ''} ${!v.disponible ? 'no-disponible' : ''}`}
                                    onClick={() => {
                                        if (v.disponible) {
                                            setVarianteSeleccionada(v);
                                        }
                                    }}
                                    title={v.disponible ? v.nombre_variante : `${v.nombre_variante} (No disponible)`}
                                >
                                    <img
                                        src={v.imagen ? getImageUrl(v.imagen) : DEFAULT_IMAGE}
                                        alt={v.nombre_variante}
                                        className="miniatura-img"
                                        loading="lazy"
                                        decoding="async"
                                        onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {product.requiere_seleccion ? (
                    <div className="selector-precios">
                        <p className="selector-titulo">Selecciona cómo deseas pagar:</p>
                        <div className="opciones-precio">
                            {opciones.map((opcion) => (
                                <label
                                    key={opcion.tipo}
                                    className={`opcion-precio ${tipoPrecioElegido === opcion.tipo ? 'selected' : ''}`}
                                >
                                    <input
                                        type="radio"
                                        name="tipo_precio"
                                        value={opcion.tipo}
                                        checked={tipoPrecioElegido === opcion.tipo}
                                        onChange={(e) => setTipoPrecioElegido(e.target.value)}
                                    />
                                    <div className="opcion-info">
                                        <span className="opcion-label">
                                            {opcion.label}
                                            {opcion.requiere_efectivo && (
                                                <span className="badge-efectivo-inline">
                                                    <FaMoneyBillWave /> EFECTIVO USD
                                                </span>
                                            )}
                                        </span>
                                        <span className="opcion-precio-valor">
                                            USD ${opcion.precio.toFixed(2)}
                                        </span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                ) : product.tiene_oferta_bs ? (
                    <div className="precios-detalle">
                        <span className="price-original-detalle">
                            USD ${parseFloat(product.precio_producto).toFixed(2)}
                        </span>
                        <span className="price-oferta-detalle">
                            Precio: USD ${getPrecioAMostrar().toFixed(2)}
                        </span>
                        <span className="ahorro-detalle">
                            Ahorras ${parseFloat(product.ahorro).toFixed(2)} ({product.porcentaje_descuento}% OFF)
                        </span>
                    </div>
                ) : (
                    <span className="price-product">
                        Precio: USD ${getPrecioAMostrar().toFixed(2)}
                    </span>
                )}

                <div className="button-add">
                    <input
                        type="number"
                        min={1}
                        className="input-product_detail"
                        value={cantidad}
                        onChange={(e) => setCantidad(e.target.value)}
                        onBlur={() => {
                            if (cantidad === '' || parseInt(cantidad) < 1) {
                                setCantidad("1");
                            }
                        }}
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
    );
};

export default ProductPage;