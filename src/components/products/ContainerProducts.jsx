import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import '../../styles/products/containerProducts.css';
import FilterProducts from './FilterProducts';
import ItemProduct from './ItemProduct';
import { useEffect, useState, useCallback, useRef } from 'react';
import { BASE_URL } from '../../services/api';
import Pagination from './Pagination';

// Espera antes de consultar el backend mientras el usuario escribe en el buscador.
const SEARCH_DEBOUNCE_MS = 350;

// Normaliza el parámetro `page` de la URL. Cualquier valor inválido cae a 1.
const parsePageParam = (rawPage) => {
  const parsed = Number.parseInt(rawPage, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
};

// Construye el estado de filtros a partir de los search params.
const buildFiltersFromParams = (params) => ({
  categoria: params.get('categoria') || '',
  marca: params.get('marca') || '',
  modelo: params.get('modelo') || '',
  precio_min: params.get('precio_min') || '',
  precio_max: params.get('precio_max') || '',
  search: params.get('search') || '',
  orden: params.get('orden') || 'nombre'
});

const ContainerProducts = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Estados para productos y paginación
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // F) La página inicial se lee de la URL para respetar enlaces compartidos
  // (?page=3 abre la página 3 en lugar de reescribirla a la 1 al montar).
  const [currentPage, setCurrentPage] = useState(() => parsePageParam(searchParams.get('page')));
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
  const [activeFilters, setActiveFilters] = useState(() => buildFiltersFromParams(searchParams));

  // D) El input se actualiza al instante, pero la petición espera al debounce.
  const [debouncedSearch, setDebouncedSearch] = useState(
    () => (searchParams.get('search') || '').trim()
  );

  // Control de navegación para evitar loops infinitos
  const isUpdatingFromURL = useRef(false);
  const isFirstUrlSync = useRef(true);

  // Efecto para detectar cambios en la URL (SOLO cuando cambia la URL externamente)
  useEffect(() => {
    if (isUpdatingFromURL.current) {
      isUpdatingFromURL.current = false;
      return;
    }

    const newFilters = buildFiltersFromParams(searchParams);

    // Solo actualizar si realmente hay cambios
    const hasChanges = JSON.stringify(newFilters) !== JSON.stringify(activeFilters);

    if (hasChanges) {
      console.log('URL cambiada externamente, actualizando filtros:', newFilters);
      setActiveFilters(newFilters);
    }

    // La página también manda desde la URL (navegación externa o enlace compartido),
    // así no se queda mostrando una página que ya no corresponde a los filtros.
    const urlPage = parsePageParam(searchParams.get('page'));
    if (urlPage !== currentPage) {
      setCurrentPage(urlPage);
    }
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
    // B) En la página 1 el parámetro se omite, de modo que la URL queda limpia.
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
    if (isFirstUrlSync.current) {
      isFirstUrlSync.current = false;
      return;
    }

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

  // D) Debounce del buscador: evita una petición por cada tecla.
  // Vaciar el buscador se aplica casi de inmediato (0 ms); escribir espera el debounce.
  useEffect(() => {
    const term = (activeFilters.search || '').trim();
    const delay = term === '' ? 0 : SEARCH_DEBOUNCE_MS;

    const timer = setTimeout(() => setDebouncedSearch(term), delay);
    return () => clearTimeout(timer);
  }, [activeFilters.search]);

  // Los filtros primitivos van a la petición; `search` se sustituye por el
  // valor debounced para que escribir no dispare peticiones.
  const { categoria, marca, modelo, precio_min, precio_max, orden } = activeFilters;

  // Mientras el usuario sigue escribiendo, la petición espera al debounce.
  const isSearchPending = (activeFilters.search || '').trim() !== debouncedSearch;

  const loadProducts = useCallback(async (signal) => {
    setLoading(true);
    setError(null);

    // Si la página no existe, no apagamos el spinner: vamos a reintentar en la 1.
    let keepLoading = false;

    try {
      const params = new URLSearchParams();

      if (categoria) params.append('categoria', categoria);
      if (marca) params.append('marca', marca);
      if (modelo) params.append('modelo', modelo);
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (precio_min) params.append('precio_min', precio_min);
      if (precio_max) params.append('precio_max', precio_max);
      if (orden) params.append('orden', orden);

      params.append('page', currentPage);
      params.append('page_size', itemsPerPage);

      const url = `${BASE_URL}/productos/?${params.toString()}`;
      console.log('Consultando API:', url);

      const response = await fetch(url, signal ? { signal } : undefined);

      if (!response.ok) {
        // C) Backstop: el backend responde 400/404 cuando la página pedida no
        // existe (p. ej. un enlace viejo con ?page=5). En vez de pintar
        // "No hay productos", volvemos a la 1 y dejamos que el efecto recargue.
        if (currentPage > 1 && (response.status === 400 || response.status === 404)) {
          keepLoading = true;
          setCurrentPage(1);
          return;
        }

        throw new Error(`No se pudieron cargar los productos (HTTP ${response.status})`);
      }

      const data = await response.json();

      if (data && data.results && data.results.data && Array.isArray(data.results.data)) {
        setProducts(data.results.data);
        setTotalItems(data.count || 0);
        setTotalPages(Math.max(1, Math.ceil((data.count || 0) / itemsPerPage)));
      } else if (data && data.data && Array.isArray(data.data)) {
        setProducts(data.data);
        setTotalItems(data.data.length);
        setTotalPages(Math.max(1, Math.ceil(data.data.length / itemsPerPage)));
      } else {
        setProducts([]);
        setTotalItems(0);
        setTotalPages(1);
      }

    } catch (error) {
      // E) Una petición abortada (filtros cambiados o desmontaje) no es un error.
      if (error?.name === 'AbortError') return;

      console.error('Error loading products:', error);
      setError(error.message);
      setProducts([]);
      setTotalItems(0);
      setTotalPages(1);
    } finally {
      if (!keepLoading && !(signal && signal.aborted)) {
        setLoading(false);
      }
    }
  }, [categoria, marca, modelo, precio_min, precio_max, orden, debouncedSearch, currentPage, itemsPerPage]);

  // Cargar productos cuando cambian los filtros o la página.
  // E) Cada cambio aborta la petición anterior para descartar respuestas viejas.
  useEffect(() => {
    if (isSearchPending) return undefined;

    const controller = new AbortController();
    loadProducts(controller.signal);

    return () => controller.abort();
  }, [loadProducts, isSearchPending]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    // A) Cualquier filtro (categoría, marca, modelo, precio, orden o búsqueda)
    // devuelve al usuario a la primera página.
    setCurrentPage(1);

    if (name === 'marca') {
      setActiveFilters(prev => ({
        ...prev,
        marca: value,
        modelo: ''
      }));
      return;
    }

    setActiveFilters(prev => ({
      ...prev,
      [name]: value
    }));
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
