import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoMdClose, IoMdOptions, IoMdSearch } from "react-icons/io";
import '../../styles/products/filterProducts.css';

const FILTER_KEYS = ['categoria', 'marca', 'modelo', 'precio_min', 'precio_max', 'search'];

const EMPTY_FILTERS = {
  categoria: '',
  marca: '',
  modelo: '',
  precio_min: '',
  precio_max: '',
  search: '',
  orden: 'nombre'
};

const FilterFields = ({
  idPrefix,
  values,
  onChange,
  filterOptions
}) => {
  const categorias = Array.isArray(filterOptions?.categorias) ? filterOptions.categorias : [];
  const marcas = Array.isArray(filterOptions?.marcas) ? filterOptions.marcas : [];
  const precios = filterOptions?.precios || { min: 0, max: 1000 };
  const modelos = values.marca && Array.isArray(filterOptions?.modelos?.[values.marca])
    ? filterOptions.modelos[values.marca]
    : [];

  return (
    <div className="filter-fields">
      <div className="filter-group filter-group--search">
        <label htmlFor={`${idPrefix}-search`}>Buscar producto</label>
        <div className="filter-input-wrap">
          <IoMdSearch className="filter-input-icon" aria-hidden="true" />
          <input
            type="text"
            id={`${idPrefix}-search`}
            name="search"
            value={values.search}
            onChange={onChange}
            placeholder="Ej: freno, amortiguador..."
            className="filter-input filter-input--search"
          />
        </div>
      </div>

      <div className="filter-group">
        <label htmlFor={`${idPrefix}-categoria`}>Categoría</label>
        <select
          id={`${idPrefix}-categoria`}
          name="categoria"
          value={values.categoria}
          onChange={onChange}
          className="filter-selector_product"
        >
          <option value="">Todas las categorías</option>
          {categorias.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre_categoria} ({cat.total_productos || 0})
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor={`${idPrefix}-marca`}>Marca de moto</label>
        <select
          id={`${idPrefix}-marca`}
          name="marca"
          value={values.marca}
          onChange={onChange}
          className="filter-selector_product"
        >
          <option value="">Todas las marcas</option>
          {marcas.map(marca => (
            <option key={marca} value={marca}>{marca}</option>
          ))}
        </select>
      </div>

      {values.marca && modelos.length > 0 && (
        <div className="filter-group">
          <label htmlFor={`${idPrefix}-modelo`}>Modelo</label>
          <select
            id={`${idPrefix}-modelo`}
            name="modelo"
            value={values.modelo}
            onChange={onChange}
            className="filter-selector_product"
          >
            <option value="">Todos los modelos</option>
            {modelos.map(modelo => (
              <option key={modelo} value={modelo}>{modelo}</option>
            ))}
          </select>
        </div>
      )}

      <div className="filter-group price-group">
        <span className="filter-group__title">Rango de precio (USD)</span>
        <div className="price-inputs">
          <input
            type="number"
            name="precio_min"
            value={values.precio_min}
            onChange={onChange}
            placeholder={`Mín $${precios.min}`}
            min={precios.min}
            max={precios.max}
            inputMode="numeric"
            aria-label="Precio mínimo en dólares"
            className="price-input"
          />
          <span className="price-separator" aria-hidden="true">—</span>
          <input
            type="number"
            name="precio_max"
            value={values.precio_max}
            onChange={onChange}
            placeholder={`Máx $${precios.max}`}
            min={precios.min}
            max={precios.max}
            inputMode="numeric"
            aria-label="Precio máximo en dólares"
            className="price-input"
          />
        </div>
      </div>

      <div className="filter-group">
        <label htmlFor={`${idPrefix}-orden`}>Ordenar por</label>
        <select
          id={`${idPrefix}-orden`}
          name="orden"
          value={values.orden}
          onChange={onChange}
          className="filter-selector_product"
        >
          <option value="nombre">Nombre (A-Z)</option>
          <option value="nombre_desc">Nombre (Z-A)</option>
          <option value="precio">Precio (menor a mayor)</option>
          <option value="precio_desc">Precio (mayor a menor)</option>
          <option value="reciente">Más recientes</option>
        </select>
      </div>
    </div>
  );
};

const FilterProducts = ({
  filterOptions,
  activeFilters,
  handleFilterChange,
  resetFilters,
  totalItems,
  onApplyFilters
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState(activeFilters);
  const drawerRef = useRef(null);
  const triggerRef = useRef(null);

  const activeFilterCount = useMemo(
    () => FILTER_KEYS.reduce(
      (count, key) => (activeFilters[key] ? count + 1 : count),
      0
    ),
    [activeFilters]
  );

  const hasActiveFilters = activeFilterCount > 0;

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  const openDrawer = () => {
    setDraftFilters({ ...EMPTY_FILTERS, ...activeFilters });
    setIsOpen(true);
  };

  const handleDraftChange = (event) => {
    const { name, value } = event.target;

    setDraftFilters(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'marca' ? { modelo: '' } : {})
    }));
  };

  // Limpiar aplica el reset inmediatamente y cierra el drawer,
  // sin obligar a pulsar "Aplicar filtros" después.
  const clearAllFilters = () => {
    setDraftFilters({ ...EMPTY_FILTERS });

    if (typeof resetFilters === 'function') {
      resetFilters();
    }

    closeDrawer();
  };

  const applyDraft = () => {
    if (typeof onApplyFilters === 'function') {
      onApplyFilters({
        ...EMPTY_FILTERS,
        ...draftFilters
      });
    }
    closeDrawer();
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeDrawer]);

  // Si la ventana deja de ser móvil (p. ej. al rotar el teléfono),
  // cerramos el drawer para no dejar el scroll bloqueado.
  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 40rem)');

    const handleViewportChange = (event) => {
      if (!event.matches) setIsOpen(false);
    };

    mobileQuery.addEventListener('change', handleViewportChange);

    return () => mobileQuery.removeEventListener('change', handleViewportChange);
  }, []);

  useEffect(() => {
    if (isOpen) drawerRef.current?.focus();
  }, [isOpen]);

  return (
    <div className="container-filter_product">
      {/* ===== FILTROS ESCRITORIO ===== */}
      <aside className="filter-product_pc" aria-label="Filtros de productos">
        <div className="filters-header">
          <div className="filters-heading">
            <span className="filters-kicker">Catálogo</span>
            <h3>Filtros</h3>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="reset-filters-btn"
            >
              Limpiar todo
            </button>
          )}
        </div>

        <FilterFields
          idPrefix="pc"
          values={activeFilters}
          onChange={handleFilterChange}
          filterOptions={filterOptions}
        />

        <div className="filter-results">
          <span className="filter-results__dot" aria-hidden="true" />
          <span>
            <strong>{totalItems}</strong> productos encontrados
          </span>
        </div>
      </aside>

      {/* ===== BARRA MÓVIL ===== */}
      <div className="filter-mobile-bar">
        <button
          type="button"
          ref={triggerRef}
          className="filter-mobile-trigger"
          onClick={openDrawer}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls="catalog-filter-drawer"
        >
          <IoMdOptions aria-hidden="true" />
          <span>Filtros</span>
          {activeFilterCount > 0 && (
            <span className="filter-mobile-trigger__count" aria-label={`${activeFilterCount} filtros activos`}>
              {activeFilterCount}
            </span>
          )}
        </button>

        <span className="filter-mobile-total">
          <strong>{totalItems}</strong> productos
        </span>
      </div>

      {/* ===== DRAWER MÓVIL ===== */}
      {isOpen && (
        <div
          className="filter-drawer-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDrawer();
          }}
        >
          <div
            id="catalog-filter-drawer"
            ref={drawerRef}
            className="filter-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-filter-title"
            tabIndex={-1}
          >
            <div className="filter-drawer__header">
              <div className="filters-heading">
                <span className="filters-kicker">Catálogo</span>
                <h2 id="catalog-filter-title">Filtros</h2>
              </div>

              <button
                type="button"
                className="filter-drawer__close"
                onClick={closeDrawer}
                aria-label="Cerrar filtros"
              >
                <IoMdClose aria-hidden="true" />
              </button>
            </div>

            <div className="filter-drawer__body">
              <FilterFields
                idPrefix="drawer"
                values={draftFilters}
                onChange={handleDraftChange}
                filterOptions={filterOptions}
              />
            </div>

            <div className="filter-drawer__footer">
              <p className="filter-drawer__summary">
                <strong>{totalItems}</strong> productos disponibles
              </p>

              <div className="filter-drawer__actions">
                <button
                  type="button"
                  className="filter-btn filter-btn--ghost"
                  onClick={clearAllFilters}
                  aria-label="Limpiar todos los filtros y aplicar"
                >
                  Limpiar
                </button>
                <button
                  type="button"
                  className="filter-btn filter-btn--primary"
                  onClick={applyDraft}
                >
                  Aplicar filtros
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterProducts;
