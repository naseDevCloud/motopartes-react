import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../../../endpoint/api'; 
import './filterHome.css';

const FilterHome = () => {
  const navigate = useNavigate();
  
  // Estados para los selects
  const [marcas, setMarcas] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [loadingMarcas, setLoadingMarcas] = useState(true);
  const [loadingModelos, setLoadingModelos] = useState(false);
  
  // Estado para los valores seleccionados
  const [selectedMarca, setSelectedMarca] = useState('');
  const [selectedModelo, setSelectedModelo] = useState('');

  // Cargar marcas disponibles desde el API
  useEffect(() => {
    const loadMarcas = async () => {
      try {
        const response = await fetch(`${BASE_URL}/tienda/opciones-filtros/`);
        const data = await response.json();
        
        if (data.status === 'success' && data.data.marcas) {
          setMarcas(data.data.marcas);
        }
      } catch (error) {
        console.error('Error loading marcas:', error);
      } finally {
        setLoadingMarcas(false);
      }
    };
    
    loadMarcas();
  }, []);

  // Cargar modelos cuando cambia la marca seleccionada
  useEffect(() => {
    if (!selectedMarca) {
      setModelos([]);
      return;
    }
    
    const loadModelos = async () => {
      setLoadingModelos(true);
      try {
        const response = await fetch(`${BASE_URL}/tienda/opciones-filtros/`);
        const data = await response.json();
        
        if (data.status === 'success' && data.data.modelos_por_marca) {
          const modelosDisponibles = data.data.modelos_por_marca[selectedMarca] || [];
          setModelos(modelosDisponibles);
        }
      } catch (error) {
        console.error('Error loading modelos:', error);
      } finally {
        setLoadingModelos(false);
      }
    };
    
    loadModelos();
  }, [selectedMarca]);

  // Manejar cambio de marca
  const handleMarcaChange = (e) => {
    const marca = e.target.value;
    setSelectedMarca(marca);
    setSelectedModelo(''); // Resetear modelo cuando cambia la marca
  };

  // Manejar cambio de modelo
  const handleModeloChange = (e) => {
    setSelectedModelo(e.target.value);
  };

  // Función para buscar
  const handleSearch = () => {
    // Construir los parámetros de búsqueda
    const searchParams = new URLSearchParams();
    
    if (selectedMarca) {
      searchParams.set('marca', selectedMarca);
    }
    
    if (selectedModelo) {
      searchParams.set('modelo', selectedModelo);
    }
    
    // Redirigir a la página de productos con los filtros
    navigate(`/tienda/todos-los-productos/?${searchParams.toString()}`);
  };

  // Función para manejar Enter en los selects
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className='filter-base_home'>
      <div className="effect-gradient_filter">
        <h2 className='title_home'>
          <span className='sangria'>D</span>omina tu <span className='text_rojo'>Motor</span>, 
          desde la comodidad de tu <span className='text_rojo'>teléfono</span>.
        </h2>
        <p className='text_home'>
          <span className='sangria'>E</span>l destino definitivo para repuestos de ingeniería de precisión. 
          Ajustes verificados por expertos para miles de modelos.
        </p>
        <div className='filter-select'>
          <h4 className='text_filter-select'>
            Empieza a buscar las partes de tu moto<span className='text_rojo'>.</span>
          </h4>
          <div className='select-section_filter'>
            <select 
              className='select_option' 
              name="marca" 
              id="marca"
              value={selectedMarca}
              onChange={handleMarcaChange}
              onKeyPress={handleKeyPress}
              disabled={loadingMarcas}
            >
              <option value="">
                {loadingMarcas ? 'Cargando marcas...' : 'Selecciona una marca'}
              </option>
              {marcas.map((marca, index) => (
                <option key={index} value={marca}>
                  {marca}
                </option>
              ))}
            </select>
            
            <select 
              className='select_option' 
              name="modelo" 
              id="modelo"
              value={selectedModelo}
              onChange={handleModeloChange}
              onKeyPress={handleKeyPress}
              disabled={!selectedMarca || loadingModelos}
            >
              <option value="">
                {!selectedMarca 
                  ? 'Primero selecciona una marca' 
                  : loadingModelos 
                    ? 'Cargando modelos...' 
                    : 'Selecciona un modelo'}
              </option>
              {modelos.map((modelo, index) => (
                <option key={index} value={modelo}>
                  {modelo}
                </option>
              ))}
            </select>

            <button 
              className='button_select' 
              onClick={handleSearch}
              disabled={!selectedMarca && !selectedModelo}
            >
              Buscar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterHome;