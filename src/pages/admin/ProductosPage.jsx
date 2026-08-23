import React, { useState, useEffect, useMemo } from 'react';
import {  FaPlus, FaTimes, FaSearch  } from 'react-icons/fa';
import AdminLayout from '../../components/admin/AdminLayout';
import ProductoForm from '../../components/admin/ProductoForm';
import ProductoCard from '../../components/admin/ProductoCard';
import { useProductos } from '../../hooks/useProductos';
import Spinner from '../../components/ui/Spinner';
import { toast } from 'react-toastify';
import { BASE_URL } from '../../services/api';
import { adminApi } from '../../services/adminApi';


const ProductosPage = () => {
    const { productos, loading, error, cargarProductos, crearProducto, actualizarProducto } = useProductos();
    const [showForm, setShowForm] = useState(false);
    const [editingProducto, setEditingProducto] = useState(null);
    const [categorias, setCategorias] = useState([]);
    const [motos, setMotos] = useState([]);
    const [saving, setSaving] = useState(false);
    
    // Estados para búsqueda
    const [busqueda, setBusqueda] = useState('');
    const [filtroCategoria, setFiltroCategoria] = useState('todas');
    const [filtroEstado, setFiltroEstado] = useState('todos'); // todos, publicados, ocultos

    useEffect(() => {
        cargarProductos();
        cargarCategoriasYMotos();
    }, []);

    const cargarCategoriasYMotos = async () => {
        try {
            const [catRes, motoRes] = await Promise.all([
                fetch(`${BASE_URL}/categorias/`),
                fetch(`${BASE_URL}/motos/`)
            ]);
            const catData = await catRes.json();
            const motoData = await motoRes.json();
            setCategorias(catData.data || []);
            setMotos(motoData.data || []);
        } catch (err) {
            console.error('Error cargando datos:', err);
        }
    };

    // Filtrar productos
    const productosFiltrados = useMemo(() => {
        return productos.filter(producto => {
            // Filtro por texto (nombre)
            const matchBusqueda = !busqueda || 
                producto.nombre_producto?.toLowerCase().includes(busqueda.toLowerCase()) || 
                producto.codigo_producto?.toLowerCase().includes(busqueda.toLowerCase());
            
            // Filtro por categoría
            const matchCategoria = filtroCategoria === 'todas' || 
                producto.categoria_producto == filtroCategoria ||
                producto.categoria_id == filtroCategoria;
            
            // Filtro por estado (publicado/oculto)
            const matchEstado = filtroEstado === 'todos' || 
                (filtroEstado === 'publicados' && producto.publicado_producto) ||
                (filtroEstado === 'ocultos' && !producto.publicado_producto);
            
            return matchBusqueda && matchCategoria && matchEstado;
        });
    }, [productos, busqueda, filtroCategoria, filtroEstado]);

    const handleSave = async (formData) => {
        setSaving(true);
        let result;
        if (editingProducto) {
            result = await actualizarProducto(editingProducto.id, formData);
        } else {
            result = await crearProducto(formData);
        }
        setSaving(false);

        if (result.success) {
            // ✅ Cambiar alert por toast
            toast.success(editingProducto ? '✅ Producto actualizado exitosamente' : '🎉 Producto creado exitosamente',{ autoClose: 3000 });
            setShowForm(false);
            setEditingProducto(null);
        }else {
            // ✅ Cambiar alert por toast
            toast.error(`❌ Error: ${result.error}`, { autoClose: 5000 });
        }
        };

    const handleEdit = (producto) => {
        setEditingProducto(producto);
        setShowForm(true);
        // Scroll al formulario
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleTogglePublicado = async (producto) => {
        const action = producto.publicado_producto ? 'ocultar' : 'publicar';
        const actionPast = producto.publicado_producto ? 'ocultado' : 'publicado';
        
        if (!confirm(`¿Estás seguro de ${action} este producto?`)) return;
        
        try {
            const formData = new FormData();
            formData.append('publicado_producto', !producto.publicado_producto);
            formData.append('nombre_producto', producto.nombre_producto);
            formData.append('categoria_producto', producto.categoria_producto);
            formData.append('precio_producto', producto.precio_producto);
            
            await actualizarProducto(producto.id, formData);
            
            toast.success(`Producto "${producto.nombre_producto}" ${actionPast} exitosamente`);
            
            // Si se ocultó, advertir y emitir evento
            if (producto.publicado_producto) {
                toast.warning('Este producto será removido de todos los carritos activos', {
                    autoClose: 5000,
                });
            }
            
            // ✅ Emitir evento para que TODOS los carritos se refresquen
            window.dispatchEvent(new CustomEvent('producto-actualizado', { 
                detail: { 
                    productoId: producto.id, 
                    publicado: false  // Se ocultó
                } 
            }));
            
        } catch (err) {
            toast.error(`Error al ${action} producto: ${err.message}`);
        }
    };

    const handleDelete = async (producto) => {
        if (!confirm(`¿Eliminar definitivamente "${producto.nombre_producto}"?\n\nEsta acción también lo eliminará de todos los carritos activos.`)) return;
        
        try {
            await adminApi.eliminarProducto(producto.id);
            toast.success(`✅ Producto "${producto.nombre_producto}" eliminado`);
            cargarProductos();
        } catch (err) {
            toast.error(`❌ Error: ${err.message}`);
    }
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingProducto(null);
    };

    // Estadísticas rápidas
    const statsProductos = useMemo(() => ({
        total: productos.length,
        publicados: productos.filter(p => p.publicado_producto).length,
        ocultos: productos.filter(p => !p.publicado_producto).length,
        mostrados: productosFiltrados.length,
    }), [productos, productosFiltrados]);

    return (
        <AdminLayout>
            <div className="dash-header">
                <h1>Gestión de Productos</h1>
                {!showForm && (
                    <button className="btn-agregar" onClick={() => setShowForm(true)}>
                        <FaPlus /> Nuevo Producto
                    </button>
                )}
            </div>

            {/* Estadísticas rápidas */}
            {!loading && !error && productos.length > 0 && (
                <div className="stats-grid" style={{ width: '100%', marginBottom: '0' }}>
                    <div className="stat-card">
                        <h3>Total</h3>
                        <span>{statsProductos.total}</span>
                    </div>
                    <div className="stat-card">
                        <h3>Publicados</h3>
                        <span className="success">{statsProductos.publicados}</span>
                    </div>
                    <div className="stat-card">
                        <h3>Ocultos</h3>
                        <span className="warning">{statsProductos.ocultos}</span>
                    </div>
                    <div className="stat-card">
                        <h3>Mostrados</h3>
                        <span>{statsProductos.mostrados}</span>
                    </div>
                </div>
            )}

            {/* Formulario */}
            {showForm && (
                <div className="producto-form-container">
                    <div className="form-header">
                        <h2>{editingProducto ? 'Editar Producto' : 'Nuevo Producto'}</h2>
                        <button className="btn-cerrar" onClick={handleCloseForm}>
                            <FaTimes />
                        </button>
                    </div>
                    <ProductoForm
                        producto={editingProducto}
                        categorias={categorias}
                        motos={motos}
                        onSave={handleSave}
                        onCancel={handleCloseForm}
                        loading={saving}
                    />
                </div>
            )}

            {/* Loading */}
            {loading && <Spinner loading={loading} />}

            {/* Error */}
            {error && (
                <div className="error-container">
                    <p>{error}</p>
                    <button onClick={cargarProductos} className="btn-reintentar">Reintentar</button>
                </div>
            )}

            {/* Filtros de búsqueda */}
            {!loading && !error && productos.length > 0 && (
                <div className="filtros-bar productos-filtros">
                    <div className="busqueda-box">
                        <FaSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Buscar producto por nombre..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>
                    
                    <select
                        value={filtroCategoria}
                        onChange={(e) => setFiltroCategoria(e.target.value)}
                        className="filtro-estado"
                    >
                        <option value="todas">Todas las categorías</option>
                        {categorias.map(cat => (
                            <option key={cat.id} value={cat.id}>
                                {cat.nombre_categoria}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filtroEstado}
                        onChange={(e) => setFiltroEstado(e.target.value)}
                        className="filtro-estado"
                    >
                        <option value="todos">Todos</option>
                        <option value="publicados">Publicados</option>
                        <option value="ocultos">Ocultos</option>
                    </select>
                </div>
            )}

            {/* Grid de productos */}
            {!loading && !error && (
                <>
                    {productos.length === 0 ? (
                        <div className="no-resultados">
                            <p>No hay productos registrados</p>
                            <button className="btn-agregar" onClick={() => setShowForm(true)}>
                                <FaPlus /> Crear primer producto
                            </button>
                        </div>
                    ) : productosFiltrados.length === 0 ? (
                        <div className="no-resultados">
                            <p>No se encontraron productos con los filtros seleccionados</p>
                            <button 
                                className="btn-reintentar" 
                                onClick={() => {
                                    setBusqueda('');
                                    setFiltroCategoria('todas');
                                    setFiltroEstado('todos');
                                }}
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className="resultados-count" style={{ width: '100%', textAlign: 'left', opacity: 0.7, fontSize: '0.9rem' }}>
                                Mostrando {productosFiltrados.length} de {productos.length} productos
                            </p>
                            <div className="productos-grid">
                                {productosFiltrados.map(producto => (
                                    <ProductoCard
                                        key={producto.id}
                                        producto={producto}
                                        onEdit={handleEdit}
                                        onTogglePublicado={handleTogglePublicado}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </>
            )}
        </AdminLayout>
    );
};

export default ProductosPage;