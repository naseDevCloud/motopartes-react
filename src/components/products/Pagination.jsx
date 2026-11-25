import '../../styles/products/pagination.css';

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange
}) => {
  const safeItemsPerPage = Math.max(1, Number(itemsPerPage) || 12);
  const safeTotalItems = Math.max(0, Number(totalItems) || 0);
  const startItem = safeTotalItems === 0 ? 0 : (currentPage - 1) * safeItemsPerPage + 1;
  const endItem = Math.min(currentPage * safeItemsPerPage, safeTotalItems);

  // Generar array de números de página
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else if (currentPage <= 3) {
      for (let i = 1; i <= 4; i++) pages.push(i);
      pages.push('...');
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push('...');
      for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
      pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  if (totalPages <= 1 && safeTotalItems <= safeItemsPerPage) return null;

  return (
    <nav className="pagination" aria-label="Paginación de productos">
      <div className="pagination__meta">
        <p className="pagination__info">
          Mostrando <strong>{startItem}–{endItem}</strong> de <strong>{safeTotalItems}</strong> productos
        </p>

        <label className="pagination__size" htmlFor="pagination-page-size">
          <span className="pagination__size-label">Por página</span>
          <select
            id="pagination-page-size"
            value={itemsPerPage}
            onChange={(event) => onItemsPerPageChange(parseInt(event.target.value, 10))}
          >
            <option value={12}>12</option>
            <option value={24}>24</option>
            <option value={48}>48</option>
          </select>
        </label>
      </div>

      <div className="pagination__controls">
        <button
          type="button"
          className="pagination__arrow"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Página anterior"
        >
          <span aria-hidden="true">‹</span>
        </button>

        <div className="pagination__pages">
          {getPageNumbers().map((page, index) => (
            page === '...' ? (
              <span key={`dots-${index}`} className="pagination__dots" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={page}
                type="button"
                className={`pagination__page ${currentPage === page ? 'is-active' : ''}`}
                onClick={() => onPageChange(page)}
                aria-label={`Ir a la página ${page}`}
                aria-current={currentPage === page ? 'page' : undefined}
              >
                {page}
              </button>
            )
          ))}
        </div>

        <button
          type="button"
          className="pagination__arrow"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Página siguiente"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
