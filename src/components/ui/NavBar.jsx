import { Link, useNavigate } from 'react-router-dom';
import { useSimpleTheme } from '../../hooks/useSimpleTheme';
import { FaCartShopping, FaCloudSun } from 'react-icons/fa6';
import { FaSearch } from "react-icons/fa";
import { IoMenu } from "react-icons/io5";
import { BsCloudMoon } from "react-icons/bs";
import '../../styles/ui/navbar.css';
import { useState } from 'react';

const NavBar = ({ numCartItems }) => {
  const { isDark, toggleTheme } = useSimpleTheme();
  const navigate = useNavigate();
  
  // Estado para el término de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  // Función para manejar la búsqueda
  const handleSearch = () => {
    if (searchTerm.trim()) {
      // Redirigir a la página de productos con el parámetro de búsqueda
      navigate(`/tienda/todos-los-productos/?search=${encodeURIComponent(searchTerm.trim())}`);
      // Limpiar el campo después de buscar (opcional)
      // setSearchTerm('');
    }
  };

  // Función para manejar Enter en el input
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className='container-navbar'>
      <div className="logo-navbar">
        <Link to={'/'}>
          <img src="/logos/logo.png" alt="Logo principal" />
        </Link>
      </div>

      <label htmlFor="open-menu" className='label-open_menu'> 
        <IoMenu/>
      </label>
      <input type="checkbox" className='open-menu' id='open-menu' />
      
      <nav className='main-navbar'>
        <ul className="list-navbar">
          <li className="item-navbar"><Link to={'/garage-probiker-VE/'}>Taller Mecanico</Link></li>
          <li className="item-navbar">
            <Link to={'consulta-cotizacion/'}>Tu Cotización</Link>
          </li>
          <li className="item-navbar primary">
            <Link to={'tienda/todos-los-productos/'}>Productos</Link>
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
        <Link className='link-cart' to={'/carrito-compras'}>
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