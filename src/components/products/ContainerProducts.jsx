import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import '../../styles/products/containerProducts.css';
import ItemProduct from './ItemProduct';
import { IoMdOptions } from "react-icons/io";
import { useEffect, useState, useCallback, useRef } from 'react';
import { BASE_URL } from '../../services/api';
import Pagination from './Pagination';

const ContainerProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isFirstRender = useRef(true); // Para controlar el primer renderizado
  
  // Estados para productos y paginación
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Estados de paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  
  // Estados para filtros y opciones
  const [filterOptions, setFilterOptions] = useState({
    categorias: [],
    marcas: [],
    modelos: {},
    precios: { min: 0, max: 1000 }
  });
  
  // Estado de filtros - Inicializado UNA SOLA VEZ desde URL
  const [activeFilters, setActiveFilters] = useState(() => {
    return {
      categoria: searchParams.get('categoria') || '',
      marca: searchParams.get('marca') || '',
      modelo: searchParams.get('modelo') || '',
      precio_min: searchParams.get('precio_min') || '',
      precio_max: searchParams.get('precio_max') || '',
      search: searchParams.get('search') || '',
      orden: searchParams.get('orden') || 'nombre'
    };
  });

  // Control de navegación para evitar loops infinitos
  const isUpdatingFromURL = useRef(false);

  // Efecto para detectar cambios en la URL (SOLO cuando cambia la URL externamente)
  useEffect(() => {
    if (isUpdatingFromURL.current) {
      isUpdatingFromURL.current = false;
      return;
    }

    const newFilters = {
      categoria: searchParams.get('categoria') || '',
      marca: searchParams.get('marca') || '',
      modelo: searchParams.get('modelo') || '',
      precio_min: searchParams.get('precio_min') || '',
      precio_max: searchParams.get('precio_max') || '',
      search: searchParams.get('search') || '',
      orden: searchParams.get('orden') || 'nombre'
    };
    
    // Solo actualizar si realmente hay cambios
    const hasChanges = JSON.stringify(newFilters) !== JSON.stringify(activeFilters);
    
    if (hasChanges && !isFirstRender.current) {
      console.log('URL cambiada externamente, actualizando filtros:', newFilters);
      setActiveFilters(newFilters);
      
      const page = searchParams.get('page');
      if (page && parseInt(page) !== currentPage) {
        setCurrentPage(parseInt(page));
      } else if (!page && currentPage !== 1) {
        setCurrentPage(1);
      }
    }
    
    isFirstRender.current = false;
  }, [location.search]);

  // Sincronizar URL cuando cambian los filtros (sin causar ciclos)
  const updateURL = useCallback((filters, page) => {
    const params = new URLSearchParams();
    
    if (filters.categoria) params.set('categoria', filters.categoria);
    if (filters.marca) params.set('marca', filters.marca);
    if (filters.modelo) params.set('modelo', filters.modelo);
    if (filters.search) params.set('search', filters.search);
    if (filters.precio_min) params.set('precio_min', filters.precio_min);
    if (filters.precio_max) params.set('precio_max', filters.precio_max);
    if (filters.orden && filters.orden !== 'nombre') params.set('orden', filters.orden);
    if (page && page !== 1) params.set('page', page);
    
    const newUrl = `${location.pathname}?${params.toString()}`;
    const currentUrl = `${location.pathname}${location.search}`;
    
    if (newUrl !== currentUrl) {
      isUpdatingFromURL.current = true;
      navigate(newUrl, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  // Actualizar URL cuando cambian filtros o página (pero no en primer render)
  useEffect(() => {
    if (isFirstRender.current) return;
    updateURL(activeFilters, currentPage);
  }, [activeFilters, currentPage, updateURL]);

  // Cargar opciones de filtros (solo una vez)
  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const response = await fetch(`${BASE_URL}/opciones-filtros/`);
        const data = await response.json();
        
        if (data.status === 'success') {
          setFilterOptions({
            categorias: Array.isArray(data.data.categorias) ? data.data.categorias : [],
            marcas: Array.isArray(data.data.marcas) ? data.data.marcas : [],
            modelos: data.data.modelos_por_marca || {},
            precios: data.data.precios || { min: 0, max: 1000 }
          });
        }
      } catch (error) {
        console.error('Error loading filter options:', error);
      }
    };
    
    loadFilterOptions();
  }, []);

  // Función para cargar productos (memoizada)
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      
      if (activeFilters.categoria) params.append('categoria', activeFilters.categoria);
      if (activeFilters.marca) params.append('marca', activeFilters.marca);
      if (activeFilters.modelo) params.append('modelo', activeFilters.modelo);
      if (activeFilters.search) params.append('search', activeFilters.search);
      if (activeFilters.precio_min) params.append('precio_min', activeFilters.precio_min);
      if (activeFilters.precio_max) params.append('precio_max', activeFilters.precio_max);
      if (activeFilters.orden) params.append('orden', activeFilters.orden);
      
      params.append('page', currentPage);
      params.append('page_size', itemsPerPage);
      
      const url = `${BASE_URL}/productos/?${params.toString()}`;
      console.log('Consultando API:', url);
      const response = await fetch(url);
      const data = await response.json();
      
      if (data && data.results && data.results.data && Array.isArray(data.results.data)) {
        setProducts(data.results.data);
        setTotalItems(data.count || 0);
        setTotalPages(Math.ceil((data.count || 0) / itemsPerPage));
      } else if (data && data.data && Array.isArray(data.data)) {
        setProducts(data.data);
        setTotalItems(data.data.length);
        setTotalPages(Math.ceil(data.data.length / itemsPerPage));
      } else {
        setProducts([]);
        setTotalItems(0);
        setTotalPages(1);
      }
      
    } catch (error) {
      console.error('Error loading products:', error);
      setError(error.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [activeFilters, currentPage, itemsPerPage]);

  // Cargar productos cuando cambian los filtros o la página
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
    }
    loadProducts();
  }, [loadProducts]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'marca') {
      setActiveFilters(prev => ({
        ...prev,
        marca: value,
        modelo: ''
      }));
    } else {
      setActiveFilters(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const resetFilters = () => {
    setActiveFilters({
      categoria: '',
      marca: '',
      modelo: '',
      precio_min: '',
      precio_max: '',
      search: '',
      orden: 'nombre'
    });
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleItemsPerPageChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  const getModelosDisponibles = () => {
    if (!activeFilters.marca) return [];
    if (!filterOptions.modelos[activeFilters.marca]) return [];
    
    const modelos = filterOptions.modelos[activeFilters.marca];
    return Array.isArray(modelos) ? modelos : [];
  };

  // Obtener nombre de categoría para mostrar
  const getCategoriaNombre = () => {
    if (!activeFilters.categoria) return null;
    const categoria = filterOptions.categorias.find(c => c.id === parseInt(activeFilters.categoria));
    return categoria ? categoria.nombre_categoria : activeFilters.categoria;
  };

  const renderProducts = () => {
    if (loading) {
      return <div className="loading-placeholder">Cargando productos...</div>;
    }
    
    if (error) {
      return (
        <div className="no-products-message">
          <p>Error al cargar los productos</p>
          <div className="error-message">Error: {error}</div>
          <button onClick={() => loadProducts()} className="reset-filters-mobile">
            Reintentar
          </button>
        </div>
      );
    }
    
    if (!Array.isArray(products) || products.length === 0) {
      return (
        <div className="no-products-message">
          <p>No se encontraron productos</p>
          <button onClick={resetFilters} className="reset-filters-mobile">
            Limpiar filtros
          </button>
        </div>
      );
    }
    
    return products.map(product => (
      <ItemProduct key={product.id} product={product} />
    ));
  };

  const categoriaNombre = getCategoriaNombre();

  return (
    <>
      

      <div className="container-filter_product">
        {/* FILTROS PARA PC */}
        <div className="filter-product_pc">
          <div className="filters-header">
            <h3>Filtros</h3>
            {(activeFilters.categoria || activeFilters.marca || activeFilters.modelo || 
              activeFilters.precio_min || activeFilters.precio_max || activeFilters.search) && (
              <button onClick={resetFilters} className="reset-filters-btn">
                Limpiar todo
              </button>
            )}
          </div>

          <div className="filter-group">
            <label htmlFor="search-pc">Buscar producto:</label>
            <input
              type="text"
              id="search-pc"
              name="search"
              value={activeFilters.search}
              onChange={handleFilterChange}
              placeholder="Ej: freno, amortiguador..."
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="categoria-pc">Categoría:</label>
            <select
              id="categoria-pc"
              name="categoria"
              value={activeFilters.categoria}
              onChange={handleFilterChange}
              className="filter-selector_product"
            >
              <option value="">Todas las categorías</option>
              {Array.isArray(filterOptions.categorias) && filterOptions.categorias.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre_categoria} ({cat.total_productos || 0})
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="marca-pc">Marca de moto:</label>
            <select
              id="marca-pc"
              name="marca"
              value={activeFilters.marca}
              onChange={handleFilterChange}
              className="filter-selector_product"
            >
              <option value="">Todas las marcas</option>
              {Array.isArray(filterOptions.marcas) && filterOptions.marcas.map(marca => (
                <option key={marca} value={marca}>{marca}</option>
              ))}
            </select>
          </div>

          {activeFilters.marca && getModelosDisponibles().length > 0 && (
            <div className="filter-group">
              <label htmlFor="modelo-pc">Modelo:</label>
              <select
                id="modelo-pc"
                name="modelo"
                value={activeFilters.modelo}
                onChange={handleFilterChange}
                className="filter-selector_product"
              >
                <option value="">Todos los modelos</option>
                {getModelosDisponibles().map(modelo => (
                  <option key={modelo} value={modelo}>{modelo}</option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-group price-group">
            <label>Rango de precio:</label>
            <div className="price-inputs">
              <input
                type="number"
                name="precio_min"
                value={activeFilters.precio_min}
                onChange={handleFilterChange}
                placeholder={`Mín $${filterOptions.precios.min}`}
                min={filterOptions.precios.min}
                max={filterOptions.precios.max}
                className="price-input"
              />
              <span className="price-separator">-</span>
              <input
                type="number"
                name="precio_max"
                value={activeFilters.precio_max}
                onChange={handleFilterChange}
                placeholder={`Máx $${filterOptions.precios.max}`}
                min={filterOptions.precios.min}
                max={filterOptions.precios.max}
                className="price-input"
              />
            </div>
          </div>

          <div className="filter-group">
            <label>Ordenar por:</label>
            <select
              name="orden"
              value={activeFilters.orden}
              onChange={handleFilterChange}
              className="filter-selector_product"
            >
              <option value="nombre">Nombre (A-Z)</option>
              <option value="nombre_desc">Nombre (Z-A)</option>
              <option value="precio">Precio (menor a mayor)</option>
              <option value="precio_desc">Precio (mayor a menor)</option>
              <option value="reciente">Más recientes</option>
            </select>
          </div>

          <div className="filter-results">
            <p>{totalItems} productos encontrados</p>
          </div>
        </div>

        {/* FILTROS MÓVIL */}
        <div className="filter-product_mobile">
          <input 
            type="checkbox" 
            name="filter-check" 
            id="filter-check" 
            className='filter-check'
          />
          <label htmlFor="filter-check" className='label-check_filter'>
            <IoMdOptions /> Filtrar Productos
          </label>
          
          <div className='content-filter_category'>
            <div className="mobile-filters-container">
              <div className="mobile-filters-header">
                <h4>Filtros</h4>
                <label htmlFor="filter-check" className="close-filters">✕</label>
              </div>

              <div className="filter-group">
                <label htmlFor="search-mobile">Buscar:</label>
                <input
                  type="text"
                  id="search-mobile"
                  name="search"
                  value={activeFilters.search}
                  onChange={handleFilterChange}
                  placeholder="Buscar producto..."
                  className="filter-input"
                />
              </div>

              <div className="filter-group">
                <label htmlFor="categoria-mobile">Categoría:</label>
                <select
                  id="categoria-mobile"
                  name="categoria"
                  value={activeFilters.categoria}
                  onChange={handleFilterChange}
                  className="filter-selector_product"
                >
                  <option value="">Todas</option>
                  {Array.isArray(filterOptions.categorias) && filterOptions.categorias.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nombre_categoria}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="marca-mobile">Marca moto:</label>
                <select
                  id="marca-mobile"
                  name="marca"
                  value={activeFilters.marca}
                  onChange={handleFilterChange}
                  className="filter-selector_product"
                >
                  <option value="">Todas</option>
                  {Array.isArray(filterOptions.marcas) && filterOptions.marcas.map(marca => (
                    <option key={marca} value={marca}>{marca}</option>
                  ))}
                </select>
              </div>

              {activeFilters.marca && getModelosDisponibles().length > 0 && (
                <div className="filter-group">
                  <label htmlFor="modelo-mobile">Modelo:</label>
                  <select
                    id="modelo-mobile"
                    name="modelo"
                    value={activeFilters.modelo}
                    onChange={handleFilterChange}
                    className="filter-selector_product"
                  >
                    <option value="">Todos</option>
                    {getModelosDisponibles().map(modelo => (
                      <option key={modelo} value={modelo}>{modelo}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="filter-group">
                <label>Ordenar por:</label>
                <select
                  name="orden"
                  value={activeFilters.orden}
                  onChange={handleFilterChange}
                  className="filter-selector_product"
                >
                  <option value="nombre">Nombre (A-Z)</option>
                  <option value="nombre_desc">Nombre (Z-A)</option>
                  <option value="precio">Precio (menor a mayor)</option>
                  <option value="precio_desc">Precio (mayor a menor)</option>
                  <option value="reciente">Más recientes</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Precio mínimo:</label>
                <input
                  type="number"
                  name="precio_min"
                  value={activeFilters.precio_min}
                  onChange={handleFilterChange}
                  placeholder="Mín"
                  className="filter-input"
                />
              </div>

              <div className="filter-group">
                <label>Precio máximo:</label>
                <input
                  type="number"
                  name="precio_max"
                  value={activeFilters.precio_max}
                  onChange={handleFilterChange}
                  placeholder="Máx"
                  className="filter-input"
                />
              </div>

              <div className="mobile-results">
                <p>{totalItems} productos</p>
              </div>

              <div className="mobile-actions">
                <button onClick={resetFilters} className="mobile-reset-btn">
                  Limpiar
                </button>
                <label htmlFor="filter-check" className="mobile-apply-btn">
                  Aplicar
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='base-container_product'>
        <div className="container-all_product">
          {renderProducts()}
        </div>

        {!loading && totalItems > 0 && (
          <div className='paginator-all_product'>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default ContainerProducts;