// services/authService.js

import axios from 'axios';
import { BASE_URL } from './api'; 

const API_URL = `${BASE_URL}/tienda/api/auth`;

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
            
            // Guardar tokens
            this.setTokens(access, refresh);
            
            // Guardar datos del usuario
            this.setUser(user);
            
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
            const refresh = this.getRefreshToken();
            if (refresh) {
                await authApi.post('/logout/', { refresh });
            }
        } catch (error) {
            console.error('Error en logout:', error);
        } finally {
            this.clearTokens();
            this.clearUser();
        }
    },

    /**
     * Refrescar token de acceso
     */
    async refreshToken() {
        try {
            const refresh = this.getRefreshToken();
            if (!refresh) throw new Error('No refresh token');
            
            const response = await authApi.post('/refresh/', { refresh });
            const { access } = response.data;
            
            this.setAccessToken(access);
            return access;
        } catch (error) {
            this.clearTokens();
            this.clearUser();
            throw error;
        }
    },

    /**
     * Verificar si el token es válido
     */
    async verifyToken() {
        try {
            const token = this.getAccessToken();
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
            const token = this.getAccessToken();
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
        const token = this.getAccessToken();
        if (!token) return false;
        
        // Verificar expiración
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const now = Math.floor(Date.now() / 1000);
            return payload.exp > now;
        } catch {
            return false;
        }
    },

    /**
     * Obtener datos del usuario guardados
     */
    getUser() {
        try {
            const user = sessionStorage.getItem('admin_user');
            return user ? JSON.parse(user) : null;
        } catch {
            return null;
        }
    },

    // Métodos privados para manejo de tokens
    getAccessToken() {
        return sessionStorage.getItem('access_token');
    },

    getRefreshToken() {
        return sessionStorage.getItem('refresh_token');
    },

    setTokens(access, refresh) {
        sessionStorage.setItem('access_token', access);
        sessionStorage.setItem('refresh_token', refresh);
    },

    setAccessToken(access) {
        sessionStorage.setItem('access_token', access);
    },

    setUser(user) {
        sessionStorage.setItem('admin_user', JSON.stringify(user));
    },

    clearTokens() {
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('refresh_token');
    },

    clearUser() {
        sessionStorage.removeItem('admin_user');
    },
};