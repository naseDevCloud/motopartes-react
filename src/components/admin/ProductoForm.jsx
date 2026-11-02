// src/components/admin/ProductoForm.jsx

import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes, FaImage, FaTag, FaAlignLeft, FaPlus, FaTrash } from 'react-icons/fa';
import { URL_IMG } from '../../services/api';
import { toast } from 'react-toastify';

const TIPOS_OFERTA = {
    SIN_OFERTA: 'sin_oferta',
    OFERTA_BS: 'oferta_bs',
    OFERTA_USD: 'oferta_usd',
    OFERTA_MIXTA: 'oferta_mixta',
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
        precio_oferta_bs: '',
        precio_oferta_usd: '',
        publicado_producto: true,
        moto_compatible_producto: [],
        image_producto: null
    });
    const [previewImage, setPreviewImage] = useState(null);

    // ✅ ESTADOS PARA LAS VARIANTES
    const [variantes, setVariantes] = useState([]);
    const [nuevaVariante, setNuevaVariante] = useState({ nombre_variante: '', disponible: true, imagen: null });

    useEffect(() => {
        if (producto) {
            setFormData({
                nombre_producto: producto.nombre_producto || '',
                descripcion_producto: producto.descripcion_producto || '',
                categoria_producto: producto.categoria_producto || '',
                precio_producto: producto.precio_producto || '',
                tipo_oferta: producto.tipo_oferta || TIPOS_OFERTA.SIN_OFERTA,
                precio_oferta_bs: producto.precio_oferta_bs || '',
                precio_oferta_usd: producto.precio_oferta_usd || '',
                publicado_producto: producto.publicado_producto ?? true,
                moto_compatible_producto: producto.moto_compatible_producto || [],
                image_producto: null
            });
            if (producto.image_producto) {
                setPreviewImage(producto.image_producto);
            }
            
            // ✅ Cargar variantes si existen
            if (producto.variantes) {
                setVariantes(producto.variantes.map(v => ({
                    id: v.id, // ✅ Guardamos el ID para saber que ya existe
                    nombre_variante: v.nombre_variante,
                    disponible: v.disponible,
                    imagen: null, 
                    imagen_preview: v.imagen ? (v.imagen.startsWith('http') ? v.imagen : `${URL_IMG}${v.imagen}`): null,
                })));
            }
        }
    }, [producto]);

    // ✅ LÓGICA PARA SABER SI MOSTRAR VARIANTES
    const categoriaSeleccionada = categorias.find(c => c.id === parseInt(formData.categoria_producto));
    const nombreCategoria = categoriaSeleccionada?.nombre_categoria?.toLowerCase() || '';
    const permiteVariantes = nombreCategoria.includes('vestimenta') || 
                             nombreCategoria.includes('casco') || 
                             nombreCategoria.includes('carrocer');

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

    // ✅ MANEJO DE VARIANTES
    const handleVarianteChange = (e) => {
        const { name, value, files, type, checked } = e.target;
        if (name === 'imagen') {
            setNuevaVariante({ ...nuevaVariante, imagen: files[0] });
        } else if (type === 'checkbox') {
            setNuevaVariante({ ...nuevaVariante, [name]: checked });
        } else {
            setNuevaVariante({ ...nuevaVariante, [name]: value });
        }
    };

    const agregarVariante = () => {
        if (!nuevaVariante.nombre_variante) return toast.error("Escribe un nombre para la variante");
        setVariantes([...variantes, nuevaVariante]);
        setNuevaVariante({ nombre_variante: '', disponible: true, imagen: null });
    };

    const eliminarVariante = (index) => {
        const nuevas = [...variantes];
        nuevas.splice(index, 1);
        setVariantes(nuevas);
    };

    // Validaciones
    const isOfertaBsValida = () => {
        if (!['oferta_bs', 'oferta_mixta'].includes(formData.tipo_oferta)) return true;
        if (!formData.precio_oferta_bs || !formData.precio_producto) return true;
        return parseFloat(formData.precio_oferta_bs) < parseFloat(formData.precio_producto);
    };

    const isOfertaUsdValida = () => {
        if (!['oferta_usd', 'oferta_mixta'].includes(formData.tipo_oferta)) return true;
        if (!formData.precio_oferta_usd || !formData.precio_producto) return true;
        return parseFloat(formData.precio_oferta_usd) < parseFloat(formData.precio_producto);
    };

    const calcularPorcentaje = (precio) => {
        if (!precio || !formData.precio_producto) return 0;
        return Math.round((1 - parseFloat(precio) / parseFloat(formData.precio_producto)) * 100);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!isOfertaBsValida() || !isOfertaUsdValida()) {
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

        // Solo enviar el precio según el tipo
        if (['oferta_bs', 'oferta_mixta'].includes(formData.tipo_oferta) && formData.precio_oferta_bs) {
            data.append('precio_oferta_bs', formData.precio_oferta_bs);
        } else {
            data.append('precio_oferta_bs', '');
        }

        if (['oferta_usd', 'oferta_mixta'].includes(formData.tipo_oferta) && formData.precio_oferta_usd) {
            data.append('precio_oferta_usd', formData.precio_oferta_usd);
        } else {
            data.append('precio_oferta_usd', '');
        }

        formData.moto_compatible_producto.forEach(motoId => {
            data.append('moto_compatible_producto', motoId);
        });

        if (formData.image_producto) {
            data.append('image_producto', formData.image_producto);
        }

        // ✅ AGREGAR VARIANTES AL FORMDATA (si la categoría lo permite)
        if (permiteVariantes) {
            const variantesSinImagenes = variantes.map((v) => {
                if (v.imagen) {
                    // Si ya tiene un ID, usamos el ID para la llave (para que el backend actualice la correcta)
                    // Si es nueva, usamos el nombre
                    const keyName = v.id ? `variante_img_${v.id}` : `variante_img_${v.nombre_variante.replace(/\s+/g, '_')}`;
                    data.append(keyName, v.imagen); 
                }
                return {
                    id: v.id, // ✅ IMPORTANTE: Enviamos el ID de la variante
                    nombre_variante: v.nombre_variante,
                    disponible: v.disponible
                };
            });
            data.append('variantes_json', JSON.stringify(variantesSinImagenes));
        }

        onSave(data);
    };

    const mostrarPrecioBs = ['oferta_bs', 'oferta_mixta'].includes(formData.tipo_oferta);
    const mostrarPrecioUsd = ['oferta_usd', 'oferta_mixta'].includes(formData.tipo_oferta);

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
                            <option key={cat.id} value={cat.id}>{cat.nombre_categoria}</option>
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
                        <label className={`tipo-oferta-option ${formData.tipo_oferta === TIPOS_OFERTA.OFERTA_BS ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="tipo_oferta"
                                value={TIPOS_OFERTA.OFERTA_BS}
                                checked={formData.tipo_oferta === TIPOS_OFERTA.OFERTA_BS}
                                onChange={handleChange}
                            />
                            <span>💵 Oferta en Bs</span>
                        </label>
                        <label className={`tipo-oferta-option ${formData.tipo_oferta === TIPOS_OFERTA.OFERTA_USD ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="tipo_oferta"
                                value={TIPOS_OFERTA.OFERTA_USD}
                                checked={formData.tipo_oferta === TIPOS_OFERTA.OFERTA_USD}
                                onChange={handleChange}
                            />
                            <span>💵 Oferta USD (efectivo)</span>
                        </label>
                        <label className={`tipo-oferta-option ${formData.tipo_oferta === TIPOS_OFERTA.OFERTA_MIXTA ? 'active' : ''}`}>
                            <input
                                type="radio"
                                name="tipo_oferta"
                                value={TIPOS_OFERTA.OFERTA_MIXTA}
                                checked={formData.tipo_oferta === TIPOS_OFERTA.OFERTA_MIXTA}
                                onChange={handleChange}
                            />
                            <span>💵 Mixta (Bs + USD)</span>
                        </label>
                    </div>
                </div>

                {/* Precio oferta Bs */}
                {mostrarPrecioBs && (
                    <div className="form-group">
                        <label htmlFor="precio_oferta_bs">
                            <FaTag /> Precio Oferta en Bs (USD) *
                        </label>
                        <input
                            type="number"
                            id="precio_oferta_bs"
                            name="precio_oferta_bs"
                            value={formData.precio_oferta_bs}
                            onChange={handleChange}
                            required
                            min="0"
                            step="0.01"
                            placeholder="Precio con descuento"
                            className={!isOfertaBsValida() ? 'input-error' : ''}
                        />
                        {!isOfertaBsValida() && (
                            <small style={{ color: '#e74c3c' }}>⚠️ Debe ser menor al precio base</small>
                        )}
                        {isOfertaBsValida() && formData.precio_oferta_bs && formData.precio_producto && (
                            <small style={{ color: '#27ae60' }}>
                                ✅ -{calcularPorcentaje(formData.precio_oferta_bs)}% OFF
                            </small>
                        )}
                    </div>
                )}

                {/* Precio oferta USD */}
                {mostrarPrecioUsd && (
                    <div className="form-group">
                        <label htmlFor="precio_oferta_usd">
                            <FaTag /> Precio Oferta USD (efectivo) *
                        </label>
                        <div className="input-with-badge">
                            <input
                                type="number"
                                id="precio_oferta_usd"
                                name="precio_oferta_usd"
                                value={formData.precio_oferta_usd}
                                onChange={handleChange}
                                required
                                min="0"
                                step="0.01"
                                placeholder="Precio pagando en efectivo"
                                className={!isOfertaUsdValida() ? 'input-error' : ''}
                            />
                            <span className="badge-efectivo">💵 SOLO EFECTIVO</span>
                        </div>
                        {!isOfertaUsdValida() && (
                            <small style={{ color: '#e74c3c' }}>⚠️ Debe ser menor al precio base</small>
                        )}
                        {isOfertaUsdValida() && formData.precio_oferta_usd && formData.precio_producto && (
                            <small style={{ color: '#27ae60' }}>
                                ✅ -{calcularPorcentaje(formData.precio_oferta_usd)}% OFF
                            </small>
                        )}
                    </div>
                )}

                {/* Imagen Principal */}
                <div className="form-group">
                    <label htmlFor="image_producto">Imagen Principal</label>
                    <div className="image-upload">
                        <input type="file" id="image_producto" name="image_producto" onChange={handleChange} accept="image/*" />
                        <label htmlFor="image_producto" className="image-label">
                            {previewImage ? (
                                <img src={previewImage.startsWith('blob:') || previewImage.startsWith('http') ? previewImage : `${URL_IMG}${previewImage}`} alt="Preview" className="image-preview" />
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

                {/* ✅ SECCIÓN DE VARIANTES (Solo si la categoría lo permite) */}
                {permiteVariantes && (
                    <div className="form-group full-width" style={{ marginTop: '1.5rem', borderTop: '1px solid #444', paddingTop: '1.5rem' }}>
                        <label style={{ fontSize: '1.1rem', color: '#ff4949', marginBottom: '1rem', display: 'block' }}>
                            Variantes (Colores / Modelos)
                        </label>
                        
                        {variantes.length > 0 && (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
        {variantes.map((v, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '0.8rem', borderRadius: '8px' }}>
                        {/* Imagen de la variante */}
                        {v.imagen ? (
                            <img src={URL.createObjectURL(v.imagen)} alt="preview" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                        ) : v.imagen_preview ? (
                            <img src={v.imagen_preview} alt="preview" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                        ) : (
                            <div style={{ width: '40px', height: '40px', background: '#333', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FaImage /></div>
                        )}
                        
                        {/* Nombre de la variante */}
                        <span style={{ flex: 1, fontWeight: 'bold' }}>{v.nombre_variante}</span>
                        
                        {/* ✅ NUEVO: Checkbox interactivo para cambiar disponibilidad en variantes existentes */}
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                            <input
                                type="checkbox"
                                checked={v.disponible}
                                onChange={(e) => {
                                    const nuevasVariantes = [...variantes];
                                    nuevasVariantes[index].disponible = e.target.checked;
                                    setVariantes(nuevasVariantes);
                                }}
                                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                            />
                            Disponible
                        </label>

                        {/* Botón eliminar */}
                        <button type="button" onClick={() => eliminarVariante(index)} style={{ background: 'transparent', border: 'none', color: '#e74c3c', cursor: 'pointer' }}>
                            <FaTrash />
                        </button>
                    </div>
                ))}
            </div>
        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.5fr auto', gap: '0.5rem', alignItems: 'end', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Color / Modelo</label>
                                <input type="text" name="nombre_variante" value={nuevaVariante.nombre_variante} onChange={handleVarianteChange} placeholder="Ej: Rojo Mate" />
                            </div>
                            <div className="form-group" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', height: '42px' }}>
                                <label style={{ margin: 0 }}>Disponible</label>
                                <input type="checkbox" name="disponible" checked={nuevaVariante.disponible} onChange={handleVarianteChange} style={{ width: '20px', height: '20px' }} />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Imagen</label>
                                <input type="file" name="imagen" onChange={handleVarianteChange} accept="image/*" style={{ fontSize: '0.8rem' }} />
                            </div>
                            <button type="button" onClick={agregarVariante} className="btn-agregar" style={{ height: '42px', margin: 0 }}>
                                <FaPlus /> Añadir
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="form-actions">
                <button type="button" className="btn-cancelar" onClick={onCancel}>
                    <FaTimes /> Cancelar
                </button>
                <button
                    type="submit"
                    className="btn-guardar"
                    disabled={loading || !isOfertaBsValida() || !isOfertaUsdValida()}
                >
                    <FaSave /> {loading ? 'Guardando...' : producto ? 'Actualizar' : 'Crear Producto'}
                </button>
            </div>
        </form>
    );
};

export default React.memo(ProductoForm);