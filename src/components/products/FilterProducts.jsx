import { IoMdOptions } from "react-icons/io";
import '../../styles/products/filterProducts.css';

const FilterProducts = ({
  filterOptions,
  activeFilters,
  handleFilterChange,
  resetFilters,
  totalItems,
  getModelosDisponibles
}) => {
  return (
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
          className="filter-check"
        />
        <label htmlFor="filter-check" className="label-check_filter">
          <IoMdOptions /> Filtrar Productos
        </label>

        <div className="content-filter_category">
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
  );
};

export default FilterProducts;