import React from 'react'
import NavBar from '../components/ui/NavBar'
import Footer from '../components/ui/Footer'
import ContentMain from '../components/ui/ContentMain'
import { ToastContainer } from 'react-toastify';
import { Outlet } from 'react-router-dom'
const MainLayout = ({numCartItems}) => {
  return (
    <>
        <NavBar numCartItems={numCartItems}/>
        <ToastContainer/>
        <ContentMain children={<Outlet/>}/>
        <Footer/>
    </>
  )
}

export default MainLayout