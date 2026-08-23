import { useState,useEffect } from 'react';
import '../../styles/landing/ubicacion.css';
import { LuClock2 } from "react-icons/lu";
import { IoIosPhonePortrait } from "react-icons/io";
import { FaRegCompass } from "react-icons/fa";
import { BsGeoAltFill } from "react-icons/bs";

const Ubicacion = () => {

    const [localizacion, setLocalizacion] = useState(true);
    const [showMap, setShowMap] = useState(false);
   
    

    useEffect(()=>{

        if(showMap){
            resetValue()
        }

    },[localizacion]);

    const resetValue = ()=>{
        setShowMap(false)
    };

  return (
    <div className='content-ubi' id='content-ubi'>
        
        <div className='flex-content_ubi'>

            <div className="maps-ubi">

                <div className="div-map" >

                    {localizacion
                    ?<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1212.3641727126212!2d-66.89325732699939!3d10.476999786134584!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8c2a59a67d4d0949%3A0x10eb8992dc7b55d7!2sProBiker%20Taller!5e0!3m2!1ses!2sve!4v1781743120372!5m2!1ses!2sve" allowfullscreen="false" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
                    :<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1079.8914395928016!2d-66.8760295909673!3d10.492040780230823!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8c2a592066a036d1%3A0x7510ce9002d32f4d!2sPROBIKER%20VENEZUELA!5e0!3m2!1ses!2sve!4v1781804546018!5m2!1ses!2sve" allowfullscreen="false" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
                    }

                    {!showMap &&(
                        <div className='bg-darkgray' >
                        <div className='icon-geolocation' onClick={()=>setShowMap(true)}>
                            <BsGeoAltFill/>
                            <div className="description-geo">
                                {localizacion
                                ?<h4>PROBIKER TALLER</h4> 
                                : <h4>TIENDA PROBIKER</h4> 
                                }

                                {localizacion
                                ?<span>C. Pedro Emilio Coll, Sta. Mónica.</span> 
                                :<span>1070 Av. Casanova, Sabana Grande.</span>
                                }

                                
                                
                            </div>

                        </div>

                        </div>
                    )}
                    
                </div>

            </div>
            <div className="info-ubi">
                <div className="title-ubi">
                    <span className="text-red">VISITANOS</span>
                    <h3>NUESTRAS SEDES<span className='text-red title'>.</span></h3>
                    <div className="botones-dinamicos_ubi">
                        <button className={localizacion ?'boton-ubi activo':'boton-ubi'} onClick={()=>setLocalizacion(true)}>Taller</button>
                        <button className={localizacion ?'boton-ubi':'boton-ubi  activo'} onClick={()=>setLocalizacion(false)}>Tienda</button>
                    </div>
                </div>

                <div className='horario-descripcion_ubi'>
                    <div className="item-detail_ubi">
                        <div className='svg-item'>
                            <FaRegCompass />
                        </div>
                        <div className="content-item">
                            <span>UBICACIÓN</span>

                            {localizacion
                            ? <p>Quinta San Judas Tadeo, C. Pedro Emilio Coll, Santa Mónica, Caracas 0212, Distrito Capital.</p>
                            : <p>1070 Av. Casanova, Sabana Grande, Caracas 1074, Distrito Capital.</p>}
                            
                        </div>
                    </div>
                    <div className="item-detail_ubi">
                        <div className='svg-item'>
                            <LuClock2/>
                        </div>
                        <div className="content-item">
                            <span>HORARIO</span>
                            {localizacion
                            ?<p>Lunes a Viernes: 9:00 a.m. - 5:30 p.m. <br />Sábado: 10:00 a.m. - 6:00 p.m.</p>
                            :<p>Lunes: 7:00 a.m. - 5:00p.m.<br />Martes a Viernes: 8:00 a.m. - 5:00 p.m. <br />Sábado: 10:00 a.m. - 3:00 p.m.</p>
                            }
                            
                        </div>

                    </div>
                    <div className="item-detail_ubi">
                        <div className='svg-item'>
                            <IoIosPhonePortrait />
                        </div>
                        
                        <div className="content-item">
                            <span>CONTACTO DIRECTO</span>
                            {localizacion
                            ?<p>+58 0412-xxxxxxx</p>
                            :<p>+58 0414-xxxxxxx</p>
                            }
                            
                        </div>
                    </div>

                    <div className="item-detail_ubi boton">
                        <button className='boton-link whatsapp'>Contactanos</button>
                        <button className='boton-link maps' onClick={()=>setShowMap(true)}>Como llegar</button>
                    </div>
                </div>
            </div>
            
        </div>

    </div>
  )
}

export default Ubicacion