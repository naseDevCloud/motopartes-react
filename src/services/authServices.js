import axios from 'axios';
import { BASE_URL } from './api';
import { 
    setAccessToken,
    getAccessToken,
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
 * Convierte un error de Axios en un Error con fieldErrors/code reutilizables.
 */
const construirErrorAuth = (error, mensajePorDefecto) => {
    if (error.response?.status === 429) {
        const err = new Error(
            'Demasiados intentos. Espera unos minutos antes de volver a probar.'
        );
        err.code = 'rate_limit';
        return err;
    }

    const data = error.response?.data;

    if (data && typeof data === 'object') {
        const fieldErrors = {};
        Object.entries(data).forEach(([key, value]) => {
            fieldErrors[key] = Array.isArray(value) ? value[0] : String(value);
        });

        const mensaje =
            fieldErrors.error ||
            fieldErrors.detail ||
            fieldErrors.non_field_errors ||
            mensajePorDefecto;

        const err = new Error(mensaje);
        err.fieldErrors = fieldErrors;
        err.code = data.code;
        return err;
    }

    return new Error(mensajePorDefecto);
};

/**
 * Servicio de autenticación
 */
export const authService = {
    /**
     * Iniciar sesión como CLIENTE (rechaza cuentas de administrador)
     */
    async clienteLogin(username, password) {
        try {
            const response = await authApi.post('/cliente/login/', {
                username,
                password
            });

            const { access, refresh, user } = response.data;

            setTokens(access, refresh);
            setUserData(user);

            return { success: true, user };
        } catch (error) {
            if (error.response?.status === 403) {
                throw new Error(
                    error.response?.data?.detail ||
                    'Esta cuenta es de administrador. Usa el acceso de administración.'
                );
            }
            if (error.response?.status === 401) {
                throw new Error('Usuario o contraseña incorrectos');
            }
            if (error.response?.status === 429) {
                throw new Error('Demasiados intentos. Espera unos minutos.');
            }
            throw new Error(
                error.response?.data?.detail || 'Error al iniciar sesión'
            );
        }
    },

    /**
     * Registro de cliente. Deja la sesión iniciada automáticamente.
     */
    async register(payload) {
        try {
            const response = await authApi.post('/register/', payload);

            const { access, refresh, user } = response.data;

            setTokens(access, refresh);
            setUserData(user);

            return { success: true, user };
        } catch (error) {
            const data = error.response?.data;

            if (data && typeof data === 'object') {
                const fieldErrors = {};
                Object.entries(data).forEach(([key, value]) => {
                    fieldErrors[key] = Array.isArray(value) ? value[0] : String(value);
                });

                const firstMessage =
                    Object.values(fieldErrors)[0] || 'No se pudo crear la cuenta';

                const err = new Error(firstMessage);
                err.fieldErrors = fieldErrors;
                throw err;
            }

            throw new Error('No se pudo crear la cuenta. Inténtalo de nuevo.');
        }
    },

    /**
     * Catálogo de preguntas de seguridad para el registro.
     * @returns {Promise<Array<{value: string, label: string}>>}
     */
    async getSecurityQuestions() {
        try {
            const response = await authApi.get('/preguntas-seguridad/');
            return response.data.preguntas || [];
        } catch (error) {
            throw construirErrorAuth(
                error,
                'No se pudieron cargar las preguntas de seguridad'
            );
        }
    },

    /**
     * Recuperación, paso 1: identifica la cuenta y devuelve sus 2 preguntas.
     * @param {string} identificador usuario, correo o teléfono
     * @returns {Promise<Array<{campo: string, clave: string, texto: string}>>}
     */
    async solicitarPreguntasRecuperacion(identificador) {
        try {
            const response = await authApi.post('/recuperar/preguntas/', {
                identificador,
            });
            return response.data.preguntas || [];
        } catch (error) {
            throw construirErrorAuth(
                error,
                'No encontramos una cuenta con esos datos'
            );
        }
    },

    /**
     * Recuperación, paso 2: valida respuestas y cambia la contraseña.
     * @returns {Promise<{message: string}>}
     */
    async verificarRespuestasRecuperacion({
        identificador,
        respuesta_seguridad_1,
        respuesta_seguridad_2,
        password,
    }) {
        try {
            const response = await authApi.post('/recuperar/verificar/', {
                identificador,
                respuesta_seguridad_1,
                respuesta_seguridad_2,
                password,
            });
            return response.data;
        } catch (error) {
            throw construirErrorAuth(
                error,
                'No se pudo recuperar la cuenta. Inténtalo de nuevo.'
            );
        }
    },

    /**
     * Obtener perfil del cliente autenticado (/api/auth/me/)
     */
    async getMe() {
        try {
            const token = getAccessToken();
            const response = await axios.get(`${API_URL}/me/`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Mantener sessionStorage sincronizado con el backend
            setUserData(response.data);

            return response.data;
        } catch {
            throw new Error('Error al obtener el perfil');
        }
    },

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
        } catch {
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