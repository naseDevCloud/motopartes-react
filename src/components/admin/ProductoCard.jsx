// src/components/admin/ProductoCard.jsx

import React from 'react';
import { FaEdit, FaEye, FaEyeSlash, FaTrash } from 'react-icons/fa';
import {  getImageUrl } from '../../services/api';

const ProductoCard = ({ producto, onEdit, onTogglePublicado, onDelete }) => {
    const tieneOfertaBs = producto.tiene_oferta_bs;
    const tieneOfertaUsd = producto.tiene_oferta_usd;
    const tieneOferta = producto.tiene_oferta;

    const precioNormal = parseFloat(producto.precio_producto || 0);
    const precioOfertaBs = tieneOfertaBs ? parseFloat(producto.precio_oferta_bs || 0) : null;
    const precioOfertaUsd = tieneOfertaUsd ? parseFloat(producto.precio_oferta_usd || 0) : null;

    const getMejorPrecio = () => {
        const precios = [];
        if (precioOfertaBs && !isNaN(precioOfertaBs)) precios.push(precioOfertaBs);
        if (precioOfertaUsd && !isNaN(precioOfertaUsd)) precios.push(precioOfertaUsd);
        return precios.length > 0 ? Math.min(...precios) : precioNormal;
    };

    const mejorPrecio = getMejorPrecio();
    const porcentaje = producto.porcentaje_descuento || 0;

    return (
        <div className={`producto-card ${!producto.publicado_producto ? 'no-publicado' : ''}`}>
            <div className="producto-imagen">
                {producto.image_producto ? (
                    <img src={getImageUrl(producto.image_producto)} alt={producto.nombre_producto} />
                ) : (
                    <div className="no-imagen">Sin imagen</div>
                )}

                {tieneOferta && porcentaje > 0 && (
                    <span className="badge-descuento-admin">-{porcentaje}%</span>
                )}

                {tieneOfertaUsd && (
                    <span className="badge-efectivo-admin">💵 Efectivo</span>
                )}
            </div>

            <div className="producto-info">
                <h3>{producto.nombre_producto}</h3>
                <h5>{producto.codigo_producto}</h5>

                <div className="producto-detalles">
                    <span className="producto-categoria">
                        {producto.categoria_nombre || `Cat. ${producto.categoria_producto}`}
                    </span>

                    {tieneOferta ? (
                        <div className="producto-precios-admin">
                            <span className="precio-original-admin">
                                ${precioNormal.toFixed(2)}
                            </span>
                            <span className="precio-oferta-admin">
                                ${mejorPrecio.toFixed(2)}
                            </span>
                        </div>
                    ) : (
                        <span className="producto-precio">
                            ${precioNormal.toFixed(2)}
                        </span>
                    )}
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
                    {onDelete && (
                        <button
                            className="btn-accion btn-eliminar-producto"
                            onClick={() => onDelete(producto)}
                            title="Eliminar producto"
                        >
                            <FaTrash /> Eliminar
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default React.memo(ProductoCard);