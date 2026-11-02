import axios from 'axios';
import { 
    getAccessToken, 
    getRefreshToken, 
    isTokenExpired,
    setAccessToken,
    handleSessionExpired,
} from '../utils/secureStorage';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';



const URL_IMG = import.meta.env.VITE_URL_IMG || 'http://localhost:8000';

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    timeout: 15000,
});

// Interceptor de peticiones
api.interceptors.request.use(
    async (config) => {
        const token = getAccessToken();
        
        if (token) {
            if (isTokenExpired(token)) {
                // Intentar renovar token
                const refreshToken = getRefreshToken();
                
                if (refreshToken) {
                    try {
                        const response = await axios.post(`${BASE_URL}/auth/refresh/`, {
                            refresh: refreshToken,
                        });
                        
                        const newAccessToken = response.data.access;
                        setAccessToken(newAccessToken);
                        config.headers.Authorization = `Bearer ${newAccessToken}`;
                    } catch (error) {
                        handleSessionExpired();
                        return Promise.reject('Sesión expirada');
                    }
                } else {
                    handleSessionExpired();
                    return Promise.reject('No hay refresh token');
                }
            } else {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor de respuestas
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Rate limiting
        if (error.response?.status === 429) {
            const msg = error.response.data?.error || 
                       'Demasiadas solicitudes. Espera unos minutos.';
            console.warn('Rate limit:', msg);
            
            // Mostrar toast si está disponible
            if (typeof window !== 'undefined') {
                import('react-toastify').then(({ toast }) => {
                    toast.warning(msg, {
                        toastId: 'rate-limit',
                        autoClose: 5000,
                    });
                }).catch(() => {
                    // react-toastify no disponible
                    alert(msg);
                });
            }
        }
        
        // Sesión expirada
        if (error.response?.status === 401) {
            const isLoginRoute = error.config?.url?.includes('/auth/login/');
            const isVerifyRoute = error.config?.url?.includes('/auth/verify/');
            
            if (!isLoginRoute && !isVerifyRoute) {
                handleSessionExpired();
            }
        }
        
        return Promise.reject(error);
    }
);

const getImageUrl = (imagePath) => {
    if (!imagePath) return ''; // O una imagen por defecto
    
    // Si la imagen ya es una URL completa (Cloudinary), la devolvemos tal cual
    if (imagePath.startsWith('http')) {
        return imagePath;
    }
    
    // Si es una ruta relativa antigua (/media/...), le concatenamos la URL_IMG
    return `${URL_IMG}${imagePath}`;
};

export { BASE_URL, URL_IMG, getImageUrl};
export default api;