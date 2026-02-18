import { useState } from 'react'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import MainLayout from './layout/MainLayout'
import HomePage from './components/home/HomePage'
import AllProducts from './components/products/AllProducts'
import './App.css'

function App() {
  

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<MainLayout/>}>
            <Route index element={<HomePage/>}/>
            <Route path='todos-los-productos/' element={<AllProducts/>}/>

          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
