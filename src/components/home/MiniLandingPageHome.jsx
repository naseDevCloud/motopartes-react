import '../../styles/home/miniLandingPage.css'

const MiniLandingPageHome = () => {
  return (
    <div className='landing-page_home'>
        <div className="base_text-landing">
            <h2>¿Necesitas un mecánico profesional?</h2>
            <p className='text-landing'>
                <span className='sangria'>S</span>omos más que mecánicos; somos aliados de tu aventura.
No reparamos solo motores; reparamos confianza. Cada llave que giramos, cada pieza que ajustamos, está pensada para que tú y tu moto sean uno en el asfalto, ¿Listo para que cada salida sea una experiencia sin límites? Tu moto lo merece, tú también.
            </p>
            <div className="buttons-redict_landing">
                <button className='boton-landing' type="submit">Contactar</button>
                <button className='boton-landing' type="submit">Más información</button>
            </div>
        </div>
        <div className="img-landing">
            <img src="images_home/landing.png" alt="" />
        </div>
    </div>
  )
}

export default MiniLandingPageHome