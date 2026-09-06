import '../../styles/ui/footer.css'
import { FaTiktok, FaInstagram, FaWhatsapp } from "react-icons/fa";
import {Link} from 'react-router-dom'


const Footer = () => {
  return (
    <footer className='base-footer'>
        <div className='container-footer'>
            <div className="submenu-footer no-mobile">
                <div className="logo-footer">
                    <img src="/logos/logo.png" alt="logofooter" />
                </div>

                <p className='text-footer'><span className='sangria'>S</span>omos tienda de moto partes a nivel nacional en Venezuela y servicios de mecánica en Distrito Capital. <br />ProBiker MOTORS.</p>

            </div>
            <div className="submenu-footer no-mobile"></div>
            <div className="submenu-footer listado">
                    <h4>Preguntas Frecuentes</h4>
                <ul className='minilist-footer'>
                    <li><Link to="/como-cotizar">¿Como cotizar?</Link></li>
                    <li>Tengo un problema con la tienda...</li>
                    <li>Tiempo de compra</li>
                </ul>
            </div>
            <div className="submenu-footer">
                <div className='socialmedia-footer'>
                    <h3>REDES SOCIALES</h3>
                    <FaTiktok/>
                    <FaInstagram/>
                    <FaWhatsapp/>
                    
                </div>
            </div>
        </div>
            <hr />
        <div className='copyright-footer'>
            <div className="text-copyright">
                <p className="copyright-text">
                    &copy;2026 Probiker todos los derechos reservados.
                </p>
            </div>
            <div className="nasedev-footer">
                <p className='text-absoluto'>Elaborado por</p>
                <img src="/logos/naseDev.png" alt="logoNase" />
            </div>
        </div>
    </footer>
  )
}

export default Footer