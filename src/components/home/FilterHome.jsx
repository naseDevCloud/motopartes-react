import React from 'react'
import './filterHome.css'
const FilterHome = () => {
  return (
    <div className='filter-base_home'>
        <div className="effect-gradient_filter">
            <h2 className='title_home'><span className='sangria'>D</span>omina tu <span className='text_rojo'>Motor</span>, desde la comodidad de tu <span className='text_rojo'>teléfono</span>.</h2>
            <p className='text_home'><span className='sangria'>E</span>l destino definitivo para repuestos de ingeniería de precisión. Ajustes verificados por expertos para miles de modelos.</p>
            <div className='filter-select'>
                <h4 className='text_filter-select'>Empieza a buscar las partes de tu moto<span className='text_rojo'>.</span></h4>
                <div className='select-section_filter'>
                  <select className='select_option' name="marca" id="marca">
                    <option value="">Marca</option>
                  </select>
                  <select className='select_option' name="modelo" id="modelo">
                    <option value="">Modelo</option>
                  </select>

                  <button className='button_select'> Buscar</button>
                  
                </div>
            </div>
        </div>
    </div>
  )
}

export default FilterHome