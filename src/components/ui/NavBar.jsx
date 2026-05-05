import { Link } from 'react-router-dom';
import { useSimpleTheme } from '../../hooks/useSimpleTheme';
import {FaCartShopping, FaCloudSun } from 'react-icons/fa6';
import { FaSearch } from "react-icons/fa";
import { IoMenu } from "react-icons/io5";
import { BsCloudMoon } from "react-icons/bs";
import './navbar.css'
const NavBar = ({numCartItems}) => {
    const { isDark, toggleTheme } = useSimpleTheme();

  return (
    <div className='container-navbar'>
        <div className="logo-navbar">
            <img src="/logos/logo.png" alt="Logo principal" />
        </div>

        <label htmlFor="open-menu" className='label-open_menu'> <IoMenu/></label>
        <input type="checkbox" className='open-menu' id='open-menu' />
        <nav className='main-navbar'>
            <ul className="list-navbar">
                
                <li className="item-navbar">Taller Mecanico</li>
                <li className="item-navbar">Accesorios</li>
                <li className="item-navbar primary"><Link to={'tienda/todos-los-productos/'}>Productos</Link></li>
                <li className='item-navbar mode-page' onClick={toggleTheme}>{isDark?<BsCloudMoon/>:<FaCloudSun/>} </li>
            </ul>
        </nav>
        <div className='search-navbar'>
            <input type="text" className='search-main_navbar' id='buscador' placeholder=' '/>
            <label className='label-main_navbar' htmlFor="buscador">Buscar repuestos</label>
            <button type="submit" className='search-button'><FaSearch /></button>
        </div>
        
        <div className='cart-navbar'>
            <Link className='link-cart' to={'/carrito-compras'}>
            <FaCartShopping className='icon-nav'/>


            {numCartItems == 0 
            ?  <span className='cart-item' style={{display:'none',visibility:'hidden'}}> </span>
            : <span className='cart-item'>{numCartItems} </span>
            }
                
            
            </Link>
        </div>
    </div>
  )
}

export default NavBar