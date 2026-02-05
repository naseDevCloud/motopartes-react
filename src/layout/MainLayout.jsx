import React from 'react'
import NavBar from '../components/ui/NavBar'
import Footer from '../components/ui/Footer'
import ContentMain from '../components/ui/ContentMain'
import { Outlet } from 'react-router-dom'
const MainLayout = () => {
  return (
    <>
        <NavBar/>
        <ContentMain children={<Outlet/>}/>
        <Footer/>
    </>
  )
}

export default MainLayout