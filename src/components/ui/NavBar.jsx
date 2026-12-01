import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useSimpleTheme } from '../../hooks/useSimpleTheme';
import { useAuth } from '../../contexts/AuthContext';
import { FaCartShopping, FaCloudSun } from 'react-icons/fa6';
import { FaSearch, FaSignOutAlt, FaUser, FaUserShield } from 'react-icons/fa';
import { IoMenu, IoClose } from "react-icons/io5";
import { BsCloudMoon } from "react-icons/bs";
import '../../styles/ui/navbar.css';

const NavBar = ({ numCartItems }) => {
  const { isDark, toggleTheme } = useSimpleTheme();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  // Estado para el menú móvil
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Estado para el término de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = () => {
    if (searchTerm.trim()) {
      navigate(`/tienda/todos-los-productos/?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm('');
      setIsMenuOpen(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = async () => {
    // Defensa: el staff no debe cerrar su sesión administrativa desde el
    // navbar público. Su salida vive en el sidebar del panel.
    if (isAdmin) {
      setIsMenuOpen(false);
      navigate('/admin/panel-admin-main/');
      return;
    }

    try {
      await logout();
    } finally {
      setIsMenuOpen(false);
      navigate('/');
    }
  };

  // Se renderiza en desktop (junto al carrito) y en el menú móvil.
  // El staff nunca ve "Mi Cuenta" ni el logout de cliente: su única acción
  // desde la tienda es volver al panel administrativo.
  const accountActions = (
    <div className="account-actions">
      {isAuthenticated ? (
        isAdmin ? (
          <Link
            to="/admin/panel-admin-main/"
            className="btn-account btn-account-admin"
            onClick={closeMenu}
            title="Ir al panel de administración"
          >
            <FaUserShield className="account-icon" aria-hidden="true" />
            <span>Ir al Panel Admin</span>
          </Link>
        ) : (
          <>
            <Link to="/mi-cuenta" className="btn-account" onClick={closeMenu}>
              <FaUser className="account-icon" aria-hidden="true" />
              <span>Mi Cuenta</span>
            </Link>

            <button
              type="button"
              className="btn-logout-nav"
              onClick={handleLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <FaSignOutAlt aria-hidden="true" />
            </button>
          </>
        )
      ) : (
        <>
          <Link to="/login" className="btn-account" onClick={closeMenu}>
            <FaUser className="account-icon" aria-hidden="true" />
            <span>Ingresar</span>
          </Link>

          <Link
            to="/registro"
            className="btn-account btn-account-primary"
            onClick={closeMenu}
          >
            Regístrate
          </Link>
        </>
      )}
    </div>
  );

  return (
    <div className='container-navbar'>
      <div className="logo-navbar">
        <Link to={'/'}>
          <img
            src="/logos/logo.webp"
            alt="Logo principal"
            width="512"
            height="356"
            fetchPriority="high"
            decoding="async"
          />
        </Link>
      </div>

      {/* Botón hamburguesa (solo móvil) */}
      <button 
        className="btn-mobile-menu public" 
        onClick={toggleMenu}
        aria-label="Abrir menú"
      >
        <IoMenu />
      </button>

      {/* Overlay para cerrar al hacer clic fuera */}
      {isMenuOpen && (
        <div className="navbar-overlay" onClick={closeMenu} />
      )}
      
      <nav className={`main-navbar ${isMenuOpen ? 'mobile-open' : ''}`}>
        {/* Botón cerrar dentro del menú */}
        <button className="btn-close-menu public" onClick={closeMenu} aria-label="Cerrar menú">
          <IoClose />
        </button>
        
        <ul className="list-navbar">
          <li className="item-navbar" onClick={closeMenu}>
            <Link to={'/garage-probiker-VE/'}>Taller Mecanico</Link>
          </li>
          <li className="item-navbar" onClick={closeMenu}>
            <Link to={'/como-cotizar/'}>Cómo Cotizar</Link>
          </li>
          <li className="item-navbar primary" onClick={closeMenu}>
            <Link to={'tienda/todos-los-productos/'}>Catálogo</Link>
          </li>
          <li className='item-navbar mode-page' onClick={toggleTheme}>
            {isDark ? <BsCloudMoon/> : <FaCloudSun/>} 
          </li>
          {/* Cuenta (solo dentro del menú móvil) */}
          <li className="item-navbar account-item-mobile">
            {accountActions}
          </li>
        </ul>
      </nav>
      
      {/* BUSCADOR FUNCIONAL */}
      <div className='search-navbar'>
        <input 
          type="text" 
          className='search-main_navbar' 
          id='buscador' 
          placeholder=' '
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <label className='label-main_navbar' htmlFor="buscador">
          Buscar repuestos
        </label>
        <button 
          type="submit" 
          className='search-button'
          onClick={handleSearch}
        >
          <FaSearch />
        </button>
      </div>

      {/* CUENTA + CERRAR SESIÓN (pegados al carrito, a la derecha) */}
      <div className='navbar-actions'>
        {accountActions}
      </div>
      
      <div className='cart-navbar'>
        <Link className='link-cart' to={'/carrito-compras'} onClick={closeMenu}>
          <FaCartShopping className='icon-nav'/>
          {numCartItems === 0 
            ? <span className='cart-item' style={{display:'none', visibility:'hidden'}}> </span>
            : <span className='cart-item'>{numCartItems}</span>
          }
        </Link>
      </div>
    </div>
  );
};

export default NavBar;
