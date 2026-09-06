import axios from 'axios';
import { BASE_URL } from './api';
import { 
    setAccessToken,
    getAccessToken,
    setRefreshToken,
    getRefreshToken,
    setTokens,
    setUserData,
    getUserData,
    clearCredentials,
    isAuthenticated,
    isTokenExpired,
} from '../utils/secureStorage';

const API_URL = `${BASE_URL}/auth`;

// Crear instancia de axios
const authApi = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Servicio de autenticación
 */
export const authService = {
    /**
     * Iniciar sesión
     */
    async login(username, password) {
        try {
            const response = await authApi.post('/login/', {
                username,
                password
            });
            
            const { access, refresh, user } = response.data;
            
            // Guardar tokens de forma segura
            setTokens(access, refresh);
            
            // Guardar datos del usuario
            setUserData(user);
            
            return { success: true, user };
        } catch (error) {
            if (error.response?.status === 403) {
                throw new Error('Solo los administradores pueden acceder');
            }
            if (error.response?.status === 401) {
                throw new Error('Credenciales inválidas');
            }
            throw new Error(error.response?.data?.detail || 'Error al iniciar sesión');
        }
    },

    /**
     * Cerrar sesión
     */
    async logout() {
        try {
            const refresh = getRefreshToken();
            if (refresh) {
                await authApi.post('/logout/', { refresh });
            }
        } catch (error) {
            console.error('Error en logout:', error);
        } finally {
            clearCredentials();
        }
    },

    /**
     * Refrescar token de acceso
     */
    async refreshToken() {
        try {
            const refresh = getRefreshToken();
            if (!refresh) throw new Error('No refresh token');
            
            const response = await authApi.post('/refresh/', { refresh });
            const { access } = response.data;
            
            setAccessToken(access);
            return access;
        } catch (error) {
            clearCredentials();
            throw error;
        }
    },

    /**
     * Verificar si el token es válido
     */
    async verifyToken() {
        try {
            const token = getAccessToken();
            if (!token) return false;
            
            await authApi.post('/verify/', { token });
            return true;
        } catch {
            return false;
        }
    },

    /**
     * Obtener perfil del usuario
     */
    async getProfile() {
        try {
            const token = getAccessToken();
            const response = await axios.get(`${API_URL}/profile/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data;
        } catch (error) {
            throw new Error('Error al obtener perfil');
        }
    },

    /**
     * Verificar si el usuario está autenticado
     */
    isAuthenticated() {
        return isAuthenticated();
    },

    /**
     * Obtener datos del usuario guardados
     */
    getUser() {
        return getUserData();
    },

    /**
     * Verificar si el token está expirado
     */
    isTokenExpired() {
        const token = getAccessToken();
        return isTokenExpired(token);
    },

    /**
     * Obtener token de acceso actual
     */
    getAccessToken() {
        return getAccessToken();
    },

    /**
     * Limpiar sesión
     */
    clearSession() {
        clearCredentials();
    },
};