import axios from 'axios'
//import {jwtDecode} from 'jwt-decode'


export const BASE_URL = 'http://127.0.0.1:8000/api';

export const URL_IMG=  'http://127.0.0.1:8000';

const api = axios.create({
    baseURL: BASE_URL,

    });



export const productAPI = {
        // Obtener productos paginados con filtros
        getProductos: async (filters = {}, page = 1, pageSize = 12) => {
            const params = new URLSearchParams();
            
            // Filtros
            if (filters.categoria) params.append('categoria', filters.categoria);
            if (filters.moto) params.append('moto', filters.moto);
            if (filters.marca) params.append('marca', filters.marca);
            if (filters.modelo) params.append('modelo', filters.modelo);
            if (filters.search) params.append('search', filters.search);
            if (filters.precio_min) params.append('precio_min', filters.precio_min);
            if (filters.precio_max) params.append('precio_max', filters.precio_max);
            if (filters.orden) params.append('orden', filters.orden);
            
            // Paginación
            params.append('page', page);
            params.append('page_size', pageSize);
            
            const url = `${BASE_URL}/productos/?${params.toString()}`;
            
            try {
            const response = await fetch(url);
            const data = await response.json();
            return data;
            } catch (error) {
            console.error('Error fetching productos:', error);
            throw error;
            }
        }
    };
/*
api.interceptors.request.use(
    (config)=>{
        const token = localStorage.getItem('access');
        if(token){
            const decoded = jwtDecode(token);
            const expiry_date = decoded.exp;
            const current_time = Date.now()/1000;
            if(expiry_date > current_time){
                config.headers.Authorization=`Bearer ${token}`
            }
        }
        return config;
    },
    (error)=>{
        return Promise.reject(error);
    }
)*/


export default api