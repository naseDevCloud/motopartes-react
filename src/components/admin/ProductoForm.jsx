import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes, FaImage } from 'react-icons/fa';

import { URL_IMG } from '../../../endpoint/api';

/**
 * Formulario reutilizable para crear/editar productos
 */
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
        categoria_producto: '',
        precio_producto: '',
        precio_descuento: '',
        activar_descuento: false,
        publicado_producto: true,
        moto_compatible_producto: [],
        image_producto: null
    });
    const [previewImage, setPreviewImage] = useState(null);

    useEffect(() => {
        if (producto) {
            // ✅ Extraer ID de categoría correctamente
            const categoriaId = typeof producto.categoria_producto === 'object' 
                ? producto.categoria_producto?.id || producto.categoria_id || ''
                : producto.categoria_producto || producto.categoria_id || '';

            // ✅ Extraer IDs de motos correctamente
            const motosIds = producto.moto_compatible_producto 
                ? (Array.isArray(producto.moto_compatible_producto) 
                    ? producto.moto_compatible_producto.map(m => typeof m === 'object' ? m.id : m)
                    : [])
                : (producto.motos_ids || []);

            setFormData({
                nombre_producto: producto.nombre_producto || '',
                categoria_producto: categoriaId,
                precio_producto: producto.precio_producto || '',
                precio_descuento: producto.precio_descuento || '',
                activar_descuento: producto.activar_descuento || false,
                publicado_producto: producto.publicado_producto ?? true,
                moto_compatible_producto: motosIds,
                image_producto: null
            });

            if (producto.image_producto) {
                setPreviewImage(producto.image_producto);
            }
        } else {
            // Resetear formulario para nuevo producto
            setFormData({
                nombre_producto: '',
                categoria_producto: '',
                precio_producto: '',
                precio_descuento: '',
                activar_descuento: false,
                publicado_producto: true,
                moto_compatible_producto: [],
                image_producto: null
            });
            setPreviewImage(null);
        }
    }, [producto]);

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        
        if (type === 'file') {
            const file = files[0];
            setFormData(prev => ({ ...prev, image_producto: file }));
            if (file) {
                setPreviewImage(URL.createObjectURL(file));
            }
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

    // ✅ Validación: el precio de descuento debe ser menor al precio original
    const isDescuentoValido = () => {
        if (!formData.activar_descuento) return true;
        if (!formData.precio_descuento || !formData.precio_producto) return true;
        return parseFloat(formData.precio_descuento) < parseFloat(formData.precio_producto);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Validar descuento
        if (!isDescuentoValido()) {
            alert('El precio de oferta debe ser menor al precio original');
            return;
        }
        
        const data = new FormData();
        data.append('nombre_producto', formData.nombre_producto);
        data.append('categoria_producto', formData.categoria_producto);
        data.append('precio_producto', formData.precio_producto);
        data.append('publicado_producto', formData.publicado_producto);
        
        // ✅ Campos de descuento
        data.append('activar_descuento', formData.activar_descuento);
        if (formData.activar_descuento && formData.precio_descuento) {
            data.append('precio_descuento', formData.precio_descuento);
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

                {/* Precio Original */}
                <div className="form-group">
                    <label htmlFor="precio_producto">Precio USD *</label>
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

                {/* ✅ Activar Descuento */}
                <div className="form-group checkbox-group">
                    <label>
                        <input
                            type="checkbox"
                            name="activar_descuento"
                            checked={formData.activar_descuento}
                            onChange={handleChange}
                        />
                        <span>🏷️ Activar precio de oferta</span>
                    </label>
                </div>

                {/* ✅ Precio de Oferta */}
                {formData.activar_descuento && (
                    <div className="form-group">
                        <label htmlFor="precio_descuento">Precio de Oferta USD *</label>
                        <input
                            type="number"
                            id="precio_descuento"
                            name="precio_descuento"
                            value={formData.precio_descuento}
                            onChange={handleChange}
                            required={formData.activar_descuento}
                            min="0"
                            step="0.01"
                            placeholder="Debe ser menor al precio original"
                            className={!isDescuentoValido() ? 'input-error' : ''}
                        />
                        {!isDescuentoValido() && (
                            <small style={{ color: '#e74c3c', display: 'block', marginTop: '4px' }}>
                                ⚠️ El precio de oferta debe ser menor al precio original (${formData.precio_producto})
                            </small>
                        )}
                        {isDescuentoValido() && formData.precio_descuento && formData.precio_producto && (
                            <small style={{ color: '#27ae60', display: 'block', marginTop: '4px' }}>
                                ✅ Ahorro: ${(parseFloat(formData.precio_producto) - parseFloat(formData.precio_descuento)).toFixed(2)} 
                                ({Math.round((1 - parseFloat(formData.precio_descuento) / parseFloat(formData.precio_producto)) * 100)}% OFF)
                            </small>
                        )}
                    </div>
                )}

                {/* Imagen */}
                <div className="form-group">
                    <label htmlFor="image_producto">Imagen</label>
                    <div className="image-upload">
                        <input
                            type="file"
                            id="image_producto"
                            name="image_producto"
                            onChange={handleChange}
                            accept="image/*"
                        />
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
                        <input
                            type="checkbox"
                            name="publicado_producto"
                            checked={formData.publicado_producto}
                            onChange={handleChange}
                        />
                        <span>Producto publicado (visible en tienda)</span>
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

            {/* Botones */}
            <div className="form-actions">
                <button 
                    type="button" 
                    className="btn-cancelar"
                    onClick={onCancel}
                >
                    <FaTimes /> Cancelar
                </button>
                <button 
                    type="submit" 
                    className="btn-guardar"
                    disabled={loading}
                >
                    <FaSave /> {loading ? 'Guardando...' : producto ? 'Actualizar' : 'Crear Producto'}
                </button>
            </div>
        </form>
    );
};

export default React.memo(ProductoForm);