import React from 'react'
import './motoInitial.css'
const MotoInitial = () => {
  return (
    <div className='content-initial'>
        <div className="gradient-bg_initial">
            
            <div className="info-content_initial">
                <div className='move-interaction'>
                    <span className='text-border'>ESTANDAR EN PRECISIÓN</span>
                    <h1 class="title-initial">Mantenimiento de <span class="text-red">Calidad</span><br />para tu Aventura<span className='text-red'>.</span></h1>
                    <p class="description-initial">
                        Especialistas en motos de 150cc a 650cc. Elevamos el estándar del<br /> cuidado mecánico con tecnología de diagnóstico avanzada <br />y manos expertas.
                    </p>
                    <div className="buttons-redirect">
                        <button type="submit" className='whatsapp-link'>Agendar Servicio</button>
                        <button type="submit" className='scroll-button'>Explorar</button>
                    </div>
                </div>
            </div>

        </div>
        
    </div>
  )
}

export default MotoInitial