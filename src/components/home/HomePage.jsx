import '../../styles/home/homePage.css'
import  FilterHome  from './FilterHome'
import BrandsCarousel from './BrandsCarousel'
import CategoryHome from './CategoryHome'
import MiniLandingPageHome from './MiniLandingPageHome'
import EndPage from './EndPage'



const HomePage = () => {
  return (
    <>
    <section className='container-home'>
      <FilterHome/>
      <BrandsCarousel/>
      <CategoryHome/>
      <MiniLandingPageHome/>
      <EndPage/>
    </section>
    
    </>
  )
}

export default HomePage