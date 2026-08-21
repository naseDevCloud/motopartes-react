import React from 'react';
import { FaEdit, FaEye, FaEyeSlash, FaTrash } from 'react-icons/fa';
import EstadoBadge from './EstadoBadge';
import { URL_IMG } from '../../../endpoint/api';

/**
 * Tarjeta de producto para la vista de administración
 */
const ProductoCard = ({ producto, onEdit, onTogglePublicado, onDelete}) => {
    return (
        <div className={`producto-card ${!producto.publicado_producto ? 'no-publicado' : ''}`}>
            <div className="producto-imagen">
                {producto.image_producto ? (
                    <img src={`${URL_IMG}${producto.image_producto}`} alt={producto.nombre_producto} />
                ) : (
                    <div className="no-imagen">Sin imagen</div>
                )}

                {producto.activar_descuento && producto.precio_descuento ?(
                    <span className="badge-descuento-admin">-{producto.porcentaje_descuento}%</span>):
                    <span className="badge-descuento-admin" style={{visibility:'hidden', display:'none'}}></span>}
            </div>
            
            <div className="producto-info">
                <h3>{producto.nombre_producto}</h3>
                <h5>{producto.codigo_producto}</h5>
                <div className="producto-detalles">
                    <span className="producto-categoria">
                        {producto.categoria_nombre || `Cat. ${producto.categoria_producto}`}
                    </span>
                    <div className="producto-precios-admin">
                        {producto.activar_descuento && producto.precio_descuento ? (
                            <>
                                <span className="precio-original-admin">
                                    ${parseFloat(producto.precio_producto).toFixed(2)}
                                </span>
                                <span className="precio-oferta-admin">
                                    ${parseFloat(producto.precio_descuento).toFixed(2)}
                                </span>
                                
                            </>
                        ) : (
                            <span className="producto-precio">
                                ${parseFloat(producto.precio_producto).toFixed(2)}
                            </span>
                        )}
                    </div>
                </div>
                
                <div className="producto-estado">
                    {producto.publicado_producto ? (
                        <span className="estado-publicado">
                            <FaEye /> Publicado
                        </span>
                    ) : (
                        <span className="estado-oculto">
                            <FaEyeSlash /> Oculto
                        </span>
                    )}
                </div>
                
                <div className="producto-acciones">
                    <button 
                        className="btn-accion btn-editar"
                        onClick={() => onEdit(producto)}
                        title="Editar producto"
                    >
                        <FaEdit /> Editar
                    </button>
                    <button 
                        className={`btn-accion ${producto.publicado_producto ? 'btn-ocultar' : 'btn-publicar'}`}
                        onClick={() => onTogglePublicado(producto)}
                        title={producto.publicado_producto ? 'Ocultar' : 'Publicar'}
                    >
                        {producto.publicado_producto ? <FaEyeSlash /> : <FaEye />}
                        {producto.publicado_producto ? 'Ocultar' : 'Publicar'}
                    </button>
                    <button className="btn-accion btn-eliminar-producto" onClick={() => onDelete(producto)} title="Eliminar producto">
                        <FaTrash /> Eliminar
                    </button>

                </div>
            </div>
        </div>
    );
};

export default React.memo(ProductoCard);