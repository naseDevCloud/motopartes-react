import React from 'react';
import { FaEdit, FaEye, FaEyeSlash } from 'react-icons/fa';
import EstadoBadge from './EstadoBadge';
import { BASE_URL } from '../../../endpoint/api';

/**
 * Tarjeta de producto para la vista de administración
 */
const ProductoCard = ({ producto, onEdit, onTogglePublicado }) => {
    return (
        <div className={`producto-card ${!producto.publicado_producto ? 'no-publicado' : ''}`}>
            <div className="producto-imagen">
                {producto.image_producto ? (
                    <img src={`${BASE_URL}${producto.image_producto}`} alt={producto.nombre_producto} />
                ) : (
                    <div className="no-imagen">Sin imagen</div>
                )}
            </div>
            
            <div className="producto-info">
                <h3>{producto.nombre_producto}</h3>
                
                <div className="producto-detalles">
                    <span className="producto-categoria">
                        {producto.categoria_nombre || `Cat. ${producto.categoria_producto}`}
                    </span>
                    <span className="producto-precio">
                        ${producto.precio_producto}
                    </span>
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
                </div>
            </div>
        </div>
    );
};

export default React.memo(ProductoCard);