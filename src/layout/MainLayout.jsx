import React from 'react'
import NavBar from '../components/ui/NavBar'
import Footer from '../components/ui/Footer'
import ContentMain from '../components/ui/ContentMain'
import { Outlet } from 'react-router-dom'
const MainLayout = ({numCartItems}) => {
  return (
    <>
        <NavBar numCartItems={numCartItems}/>
        <ContentMain children={<Outlet/>}/>
        <Footer/>
    </>
  )
}

export default MainLayout