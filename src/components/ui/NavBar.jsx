import { Link, useNavigate } from 'react-router-dom';
import { useSimpleTheme } from '../../hooks/useSimpleTheme';
import { useAuth } from '../../contexts/AuthContext';
import { FaCartShopping, FaCloudSun } from 'react-icons/fa6';
import { FaSearch } from "react-icons/fa";
import { IoMenu, IoClose } from "react-icons/io5";
import { BsCloudMoon } from "react-icons/bs";
import '../../styles/ui/navbar.css';
import { useState } from 'react';

const NavBar = ({ numCartItems }) => {
  const { isDark, toggleTheme } = useSimpleTheme();
  const { isAuthenticated, isStaff, user } = useAuth();
  const navigate = useNavigate();

  const esCliente = isAuthenticated && !isStaff;
  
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

  return (
    <div className='container-navbar'>
      <div className="logo-navbar">
        <Link to={'/'}>
          <img src="/logos/logo.png" alt="Logo principal" />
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
          <li className="item-navbar" onClick={closeMenu}>
            <Link to={'consulta-cotizacion/'}>Tu Cotización</Link>
          </li>
          <li className="item-navbar primary" onClick={closeMenu}>
            <Link to={'tienda/todos-los-productos/'}>Catálogo</Link>
          </li>
          <li className="item-navbar" onClick={closeMenu}>
            <Link to={esCliente ? '/mi-cuenta' : '/login'}>
              {esCliente ? (user?.first_name || 'Mi cuenta') : 'Ingresar'}
            </Link>
          </li>
          <li className='item-navbar mode-page' onClick={toggleTheme}>
            {isDark ? <BsCloudMoon/> : <FaCloudSun/>} 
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