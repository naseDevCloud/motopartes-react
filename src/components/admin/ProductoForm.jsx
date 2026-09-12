// src/components/admin/ProductoForm.jsx

import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes, FaImage, FaDollarSign, FaTag, FaAlignLeft } from 'react-icons/fa';
import {URL_IMG} from '../../services/api';


const TIPOS_OFERTA = {
    SIN_OFERTA: 'sin_oferta',
    DESCUENTO_GENERAL: 'descuento_general',
    OFERTA_EFECTIVO: 'oferta_efectivo',
};

const ProductoForm = ({ 
    producto = null, 
    categorias = [], 
    motos = [], 
    onSave, 
    onCancel,
    loading = false 
}) => {
    const [formData, setFormData] = useState({
        nombre_producto: '',
        descripcion_producto: '',
        categoria_producto: '',
        precio_producto: '',
        tipo_oferta: TIPOS_OFERTA.SIN_OFERTA,
        precio_descuento: '',
        precio_oferta_efectivo: '',
        publicado_producto: true,
        moto_compatible_producto: [],
        image_producto: null
    });
    const [previewImage, setPreviewImage] = useState(null);

    useEffect(() => {
        if (producto) {
            setFormData({
                nombre_producto: producto.nombre_producto || '',
                descripcion_producto: producto.descripcion_producto || '',
                categoria_producto: producto.categoria_producto || '',
                precio_producto: producto.precio_producto || '',
                tipo_oferta: producto.tipo_oferta || TIPOS_OFERTA.SIN_OFERTA,
                precio_descuento: producto.precio_descuento || '',
                precio_oferta_efectivo: producto.precio_oferta_efectivo || '',
                publicado_producto: producto.publicado_producto ?? true,
                moto_compatible_producto: producto.moto_compatible_producto || [],
                image_producto: null
            });
            if (producto.image_producto) {
                setPreviewImage(producto.image_producto);
            }
        }
    }, [producto]);

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        
        if (type === 'file') {
            const file = files[0];
            setFormData(prev => ({ ...prev, image_producto: file }));
            if (file) setPreviewImage(URL.createObjectURL(file));
        } else if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleMotoChange = (motoId) => {
        setFormData(prev => {
            const motos = prev.moto_compatible_producto.includes(motoId)
                ? prev.moto_compatible_producto.filter(id => id !== motoId)
                : [...prev.moto_compatible_producto, motoId];
            return { ...prev, moto_compatible_producto: motos };
        });
    };

    const isDescuentoValido = () => {
        if (formData.tipo_oferta !== TIPOS_OFERTA.DESCUENTO_GENERAL) return true;
        if (!formData.precio_descuento || !formData.precio_producto) return true;
        return parseFloat(formData.precio_descuento) < parseFloat(formData.precio_producto);
    };

    const isOfertaEfectivoValida = () => {
        if (formData.tipo_oferta !== TIPOS_OFERTA.OFERTA_EFECTIVO) return true;
        if (!formData.precio_oferta_efectivo || !formData.precio_producto) return true;
        return parseFloat(formData.precio_oferta_efectivo) < parseFloat(formData.precio_producto);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!isDescuentoValido() || !isOfertaEfectivoValida()) {
            alert('Verifica que los precios de oferta sean menores al precio base');
            return;
        }
        
        const data = new FormData();
        data.append('nombre_producto', formData.nombre_producto);
        data.append('descripcion_producto', formData.descripcion_producto || '');
        data.append('categoria_producto', formData.categoria_producto);
        data.append('precio_producto', formData.precio_producto);
        data.append('publicado_producto', formData.publicado_producto);
        data.append('tipo_oferta', formData.tipo_oferta);
        
        if (formData.tipo_oferta === TIPOS_OFERTA.DESCUENTO_GENERAL && formData.precio_descuento) {
            data.append('precio_descuento', formData.precio_descuento);
        } else {
            data.append('precio_descuento', '');
        }
        
        if (formData.tipo_oferta === TIPOS_OFERTA.OFERTA_EFECTIVO && formData.precio_oferta_efectivo) {
            data.append('precio_oferta_efectivo', formData.precio_oferta_efectivo);
        } else {
            data.append('precio_oferta_efectivo', '');
        }
        
        formData.moto_compatible_producto.forEach(motoId => {
            data.append('moto_compatible_producto', motoId);
        });
        
        if (formData.image_producto) {
            data.append('image_producto', formData.image_producto);
        }
        
        onSave(data);
    };

    return (
        <form onSubmit={handleSubmit} className="producto-form">
            <div className="form-grid">
                {/* Nombre */}
                <div className="form-group full-width">
                    <label htmlFor="nombre_producto">Nombre del Producto *</label>
                    <input
                        type="text"
                        id="nombre_producto"
                        name="nombre_producto"
                        value={formData.nombre_producto}
                        onChange={handleChange}
                        required
                        placeholder="Ej: Caja de Velocidades Horse 150cc"
                    />
                </div>

                {/* Descripción */}
                <div className="form-group full-width">
                    <label htmlFor="descripcion_producto">
                        <FaAlignLeft /> Descripción del Producto
                    </label>
                    <textarea
                        id="descripcion_producto"
                        name="descripcion_producto"
                        value={formData.descripcion_producto}
                        onChange={handleChange}
                        rows="4"
                        maxLength="500"
                        placeholder="Información adicional del producto..."
                    />
                    <small style={{ opacity: 0.6 }}>
                        {formData.descripcion_producto.length}/500 caracteres
                    </small>
                </div>

                {/* Categoría */}
                <div className="form-group">
                    <label htmlFor="categoria_producto">Categoría *</label>
                    <select
                        id="categoria_producto"
                        name="categoria_producto"
                        value={formData.categoria_producto}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Seleccionar categoría</option>
                        {categorias.map(cat => (
                            <option key={cat.id} value={cat.id}>
                                {cat.nombre_categoria}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Precio Base */}
                <div className="form-group">
                    <label htmlFor="precio_producto">Precio Base USD *</label>
                    <input
                        type="number"
                        id="precio_producto"
                        name="precio_producto"
                        value={formData.precio_producto}
                        onChange={handleChange}
                        required
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                    />
                </div>

                {/* Selector de tipo de oferta */}
                <div className="form-group full-width">
                    <label><FaTag /> Tipo de Oferta</label>
                    <div className="tipo-oferta-selector">
                        <label className={`tipo-oferta-option ${formData.tipo_oferta === TIPOS_OFERTA.SIN_OFERTA ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="tipo_oferta"
                                value={TIPOS_OFERTA.SIN_OFERTA}
                                checked={formData.tipo_oferta === TIPOS_OFERTA.SIN_OFERTA}
                                onChange={handleChange}
                            />
                            <span>Sin oferta</span>
                        </label>
                        <label className={`tipo-oferta-option ${formData.tipo_oferta === TIPOS_OFERTA.DESCUENTO_GENERAL ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="tipo_oferta"
                                value={TIPOS_OFERTA.DESCUENTO_GENERAL}
                                checked={formData.tipo_oferta === TIPOS_OFERTA.DESCUENTO_GENERAL}
                                onChange={handleChange}
                            />
                            <span>Descuento general</span>
                        </label>
                        <label className={`tipo-oferta-option ${formData.tipo_oferta === TIPOS_OFERTA.OFERTA_EFECTIVO ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="tipo_oferta"
                                value={TIPOS_OFERTA.OFERTA_EFECTIVO}
                                checked={formData.tipo_oferta === TIPOS_OFERTA.OFERTA_EFECTIVO}
                                onChange={handleChange}
                            />
                            <span>💵 Solo efectivo USD</span>
                        </label>
                    </div>
                </div>

                {/* Precio descuento general */}
                {formData.tipo_oferta === TIPOS_OFERTA.DESCUENTO_GENERAL && (
                    <div className="form-group">
                        <label htmlFor="precio_descuento">
                            <FaTag /> Precio de Oferta General *
                        </label>
                        <input
                            type="number"
                            id="precio_descuento"
                            name="precio_descuento"
                            value={formData.precio_descuento}
                            onChange={handleChange}
                            required
                            min="0"
                            step="0.01"
                            placeholder="Precio con descuento"
                            className={!isDescuentoValido() ? 'input-error' : ''}
                        />
                        {!isDescuentoValido() && (
                            <small style={{ color: '#e74c3c' }}>⚠️ Debe ser menor al precio base</small>
                        )}
                        {isDescuentoValido() && formData.precio_descuento && formData.precio_producto && (
                            <small style={{ color: '#27ae60' }}>
                                ✅ -{Math.round((1 - parseFloat(formData.precio_descuento) / parseFloat(formData.precio_producto)) * 100)}% 
                                (Ahorro: ${(parseFloat(formData.precio_producto) - parseFloat(formData.precio_descuento)).toFixed(2)})
                            </small>
                        )}
                    </div>
                )}

                {/* Precio oferta efectivo */}
                {formData.tipo_oferta === TIPOS_OFERTA.OFERTA_EFECTIVO && (
                    <div className="form-group">
                        <label htmlFor="precio_oferta_efectivo">
                            <FaDollarSign /> Precio Oferta (Efectivo USD) *
                        </label>
                        <div className="input-with-badge">
                            <input
                                type="number"
                                id="precio_oferta_efectivo"
                                name="precio_oferta_efectivo"
                                value={formData.precio_oferta_efectivo}
                                onChange={handleChange}
                                required
                                min="0"
                                step="0.01"
                                placeholder="Precio pagando en efectivo"
                                className={!isOfertaEfectivoValida() ? 'input-error' : ''}
                            />
                            <span className="badge-efectivo">💵 SOLO EFECTIVO</span>
                        </div>
                        {!isOfertaEfectivoValida() && (
                            <small style={{ color: '#e74c3c' }}>⚠️ Debe ser menor al precio base</small>
                        )}
                        {isOfertaEfectivoValida() && formData.precio_oferta_efectivo && formData.precio_producto && (
                            <small style={{ color: '#27ae60' }}>
                                ✅ -{Math.round((1 - parseFloat(formData.precio_oferta_efectivo) / parseFloat(formData.precio_producto)) * 100)}% 
                                (Ahorro: ${(parseFloat(formData.precio_producto) - parseFloat(formData.precio_oferta_efectivo)).toFixed(2)})
                            </small>
                        )}
                    </div>
                )}

                {/* Imagen */}
                <div className="form-group">
                    <label htmlFor="image_producto">Imagen</label>
                    <div className="image-upload">
                        <input type="file" id="image_producto" name="image_producto" onChange={handleChange} accept="image/*" />
                        <label htmlFor="image_producto" className="image-label">
                            {previewImage ? (
                                <img src={`${URL_IMG}${previewImage}`} alt="Preview" className="image-preview" />
                            ) : (
                                <div className="image-placeholder">
                                    <FaImage />
                                    <span>Seleccionar imagen</span>
                                </div>
                            )}
                        </label>
                    </div>
                </div>

                {/* Publicado */}
                <div className="form-group checkbox-group">
                    <label>
                        <input type="checkbox" name="publicado_producto" checked={formData.publicado_producto} onChange={handleChange} />
                        <span>Producto publicado</span>
                    </label>
                </div>

                {/* Motos compatibles */}
                <div className="form-group full-width">
                    <label>Motos Compatibles</label>
                    <div className="motos-grid">
                        {motos.map(moto => (
                            <label key={moto.id} className="moto-checkbox">
                                <input
                                    type="checkbox"
                                    checked={formData.moto_compatible_producto.includes(moto.id)}
                                    onChange={() => handleMotoChange(moto.id)}
                                />
                                <span>{moto.nombre_completo || `${moto.marca_moto} ${moto.modelo_moto}`}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            <div className="form-actions">
                <button type="button" className="btn-cancelar" onClick={onCancel}>
                    <FaTimes /> Cancelar
                </button>
                <button 
                    type="submit" 
                    className="btn-guardar"
                    disabled={loading || !isDescuentoValido() || !isOfertaEfectivoValida()}
                >
                    <FaSave /> {loading ? 'Guardando...' : producto ? 'Actualizar' : 'Crear Producto'}
                </button>
            </div>
        </form>
    );
};

export default React.memo(ProductoForm);