import '../../styles/pages/lpGarage.css';
import MotoInitial from '../../components/landing/MotoInitial';
import BarInfo from '../../components/landing/BarInfo';
import ScrollX from '../../components/landing/ScrollX';
import Promo from '../../components/landing/Promo';
import Ubicacion from '../../components/landing/Ubicacion';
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