import React from 'react'
import {FaCartShopping} from 'react-icons/fa6';
import { FaSearch } from "react-icons/fa";
import { IoMenu } from "react-icons/io5";
import './navbar.css'
const NavBar = () => {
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
                <li className="item-navbar primary">Productos</li>
                
            </ul>
        </nav>
        <div className='search-navbar'>
            <input type="text" className='search-main_navbar' id='buscador' placeholder=' '/>
            <label className='label-main_navbar' htmlFor="buscador">Buscar repuestos</label>
            <button type="submit" className='search-button'><FaSearch /></button>
        </div>
        <div className='cart-navbar'>
            <FaCartShopping/>
        </div>
    </div>
  )
}

export default NavBar