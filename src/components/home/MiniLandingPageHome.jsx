import '../../styles/home/miniLandingPage.css'
import {Link} from 'react-router-dom'

const MiniLandingPageHome = () => {
  return (
    <section className='landing-page_home'>
      <div className="base_text-landing">
        <span className="landing-eyebrow">Tu moto en manos expertas</span>
        <h2>¿Necesitas un mecánico profesional?</h2>
        <p className='text-landing'>
          Somos más que mecánicos; somos aliados de tu aventura. No reparamos
          solo motores, reparamos confianza. Cada llave que giramos, cada pieza
          que ajustamos, está pensada para que tú y tu moto sean uno en el
          asfalto. ¿Listo para que cada salida sea una experiencia sin límites?
          Tu moto lo merece, tú también.
        </p>
        <div className="buttons-redict_landing">
          <button className='boton-landing boton-primary' type="button">
            Contactar
          </button>
          <button className='boton-landing boton-ghost' type="button">
            <Link to="/garage-probiker-VE/#content-initial">Más información</Link>
            
          </button>
        </div>
      </div>

      <div className="img-landing">
        <img src="images_home/landing.png" alt="Mecánico trabajando en una moto" />
        <div className="img-overlay" aria-hidden="true" />
      </div>
    </section>
  )
}

export default MiniLandingPageHome