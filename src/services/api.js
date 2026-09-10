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
        // SOLO manejar 401 si no es la ruta de login
        if (error.response?.status === 401) {
            const isLoginRoute = error.config?.url?.includes('/auth/login/');
            const isVerifyRoute = error.config?.url?.includes('/auth/verify/');
            
            // NO redirigir si es login o verify
            if (!isLoginRoute && !isVerifyRoute) {
                handleSessionExpired();
            }
        }
        return Promise.reject(error);
    }
);

export { BASE_URL, URL_IMG };
export default api;