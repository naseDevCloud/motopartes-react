import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import '../../styles/products/containerProducts.css';
import FilterProducts from './FilterProducts';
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

  // ✅ Aplica el borrador del drawer móvil y vuelve a la primera página
  const handleApplyFilters = (filters) => {
    setActiveFilters({ ...filters });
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



  return (
    <>
      

      <FilterProducts
        filterOptions={filterOptions}
        activeFilters={activeFilters}
        handleFilterChange={handleFilterChange}
        resetFilters={resetFilters}
        totalItems={totalItems}
        getModelosDisponibles={getModelosDisponibles}
        onApplyFilters={handleApplyFilters}
      />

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