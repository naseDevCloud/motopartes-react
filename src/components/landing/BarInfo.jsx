import '../../styles/landing/barInfo.css'
import { TbMotorbike } from "react-icons/tb";
import { FaMountainCity } from "react-icons/fa6";
import { LiaTachometerAltSolid } from "react-icons/lia";
import { GiCampingTent } from "react-icons/gi";


const BarInfo = () => {
  return (
    <div className='bar-range' id='bar-range'>

        <div className="subtitle-bar">
            <span className="text-red bar">Rango de Especialidad</span>
            <h2>Desde 150cc <br />Hasta 650cc</h2>
        </div>
        <div className='container-icon_bar'>
            <div className="icon-item_bar">
                <TbMotorbike/>
                <span>Urbanas <br />(150cc - 250cc)</span>
            </div>
            <div className="icon-item_bar">
                <FaMountainCity/>
                <span>Doble Propósito <br />(250cc - 400cc)</span>
            </div>
            <div className="icon-item_bar">
                <LiaTachometerAltSolid/>
                <span>Deportivas <br />(400cc - 650cc)</span>
            </div>
            <div className="icon-item_bar">
                <GiCampingTent/>
                <span>Adventure <br />(650cc)</span>
            </div>
        </div>

    </div>
  )
}

export default BarInfo