import React, { Suspense } from 'react'
import NavBar from '../components/ui/NavBar'
import Footer from '../components/ui/Footer'
import ContentMain from '../components/ui/ContentMain'
import { ToastContainer } from 'react-toastify';
import { Outlet } from 'react-router-dom'

// Fallback mientras se descarga el chunk de la ruta (code splitting).
const CargandoRuta = () => (
  <div className="route-fallback" role="status" aria-live="polite">
    <span className="route-fallback__dot" aria-hidden="true" />
    Cargando…
  </div>
);

const MainLayout = ({numCartItems}) => {
  return (
    <>
        <NavBar numCartItems={numCartItems}/>
        <ToastContainer/>
        <ContentMain>
          <Suspense fallback={<CargandoRuta />}>
            <Outlet/>
          </Suspense>
        </ContentMain>
        <Footer/>
    </>
  )
}

export default MainLayout
