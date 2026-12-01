import '../../styles/ui/footer.css'
import { FaTiktok, FaInstagram, FaWhatsapp } from "react-icons/fa";
import {Link} from 'react-router-dom'


const Footer = () => {
  return (
    <footer className='base-footer'>
        <div className='container-footer'>
            <div className="submenu-footer no-mobile">
                <div className="logo-footer">
                    <img
                        src="/logos/logo.webp"
                        alt="logofooter"
                        width="512"
                        height="356"
                        loading="lazy"
                        decoding="async"
                    />
                </div>

                <p className='text-footer'><span className='sangria'>S</span>omos tienda de moto partes a nivel nacional en Venezuela y servicios de mecánica en Distrito Capital. <br />ProBiker MOTORS.</p>

            </div>
            <div className="submenu-footer no-mobile"></div>
            <div className="submenu-footer listado">
                    <h4><Link to="/preguntas-frecuentes">Preguntas Frecuentes</Link></h4>
                <ul className='minilist-footer'>
                    <li><Link to="/como-cotizar">¿Como cotizar?</Link></li>
                    <li><Link to="/preguntas-frecuentes">¿Como funciona el delivery?</Link></li>
                    <li><Link to="/preguntas-frecuentes">Tiempo de compra</Link></li>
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
                <img src="/logos/naseDev.png" alt="logoNase" loading="lazy" decoding="async" />
            </div>
        </div>
    </footer>
  )
}

export default Footer