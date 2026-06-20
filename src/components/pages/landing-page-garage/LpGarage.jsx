import './lpGarage.css';
import MotoInitial from '../../landing-page/MotoInitial';
import BarInfo from '../../landing-page/BarInfo';
import ScrollX from '../../landing-page/ScrollX';
import Promo from '../../landing-page/Promo';
import Ubicacion from '../../landing-page/Ubicacion';
const LpGarage = () => {
  return (
    <section className='section-lp_garage'>
        
        <MotoInitial/>
        <BarInfo/>
        <ScrollX/>
        <Promo/>
        <Ubicacion/>
    </section >
  )
}

export default LpGarage