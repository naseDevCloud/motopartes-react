import { useState } from 'react'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import MainLayout from './layout/MainLayout'
import './App.css'

function App() {
  

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<MainLayout/>}>

          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
