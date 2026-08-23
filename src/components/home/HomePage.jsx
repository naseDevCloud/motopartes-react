import '../../styles/home/homePage.css'
import  FilterHome  from './FilterHome'
import CategoryHome from './CategoryHome'
import MiniLandingPageHome from './MiniLandingPageHome'
import EndPage from './EndPage'


const HomePage = () => {
  return (
    <>
    <section className='container-home'>
      <FilterHome/>
      <CategoryHome/>
      <MiniLandingPageHome/>
      <EndPage/>
    </section>
    
    </>
  )
}

export default HomePage