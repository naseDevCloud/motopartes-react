// services/adminApi.js

import api, { BASE_URL } from "./api";

/**
 * Extrae el nombre de archivo del header Content-Disposition.
 * Si el navegador no puede leerlo (CORS), usa un nombre de respaldo.
 */
const obtenerNombreArchivo = (contentDisposition, id) => {
    if (typeof contentDisposition === 'string') {
        const coincidencia = contentDisposition.match(
            /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i
        );
        if (coincidencia?.[1]) {
            try {
                return decodeURIComponent(coincidencia[1].trim());
            } catch {
                return coincidencia[1].trim();
            }
        }
    }
    return `Cotizacion_${id}.pdf`;
};

/**
 * Convierte el error de una descarga blob en un mensaje legible.
 */
const obtenerMensajeErrorDescarga = async (error) => {
    if (typeof error === 'string') return error;

    const data = error?.response?.data;

    if (data instanceof Blob) {
        try {
            const texto = await data.text();
            const json = JSON.parse(texto);
            return json.error || json.detail || 'No se pudo generar el recibo PDF.';
        } catch {
            // El cuerpo no era JSON.
        }
    }

    if (data && typeof data === 'object') {
        return data.error || data.detail || 'No se pudo generar el recibo PDF.';
    }

    if (error?.response?.status === 403) {
        return 'No tienes permisos para descargar este recibo.';
    }
    if (error?.response?.status === 404) {
        return 'La cotización ya no existe.';
    }

    return 'No se pudo generar el recibo PDF. Inténtalo de nuevo.';
};

/**
 * Obtener el token de acceso desde sessionStorage
 */
const getAccessToken = () => {
    return sessionStorage.getItem('access_token');
};

/**
 * Obtener el refresh token desde sessionStorage
 */
const getRefreshToken = () => {
    return sessionStorage.getItem('refresh_token');
};

/**
 * Guardar el nuevo token de acceso
 */
const setAccessToken = (token) => {
    sessionStorage.setItem('access_token', token);
};

/**
 * Limpiar todos los tokens y datos de usuario
 */
const clearAuthData = () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('refresh_token');
    sessionStorage.removeItem('admin_user');
};

/**
 * Refrescar el token de acceso usando el refresh token
 */
const refreshAccessToken = async () => {
    const refresh = getRefreshToken();
    
    if (!refresh) {
        clearAuthData();
        throw new Error('No hay sesión activa');
    }

    try {
        const response = await fetch(`${BASE_URL}/auth/refresh/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh })
        });

        if (!response.ok) {
            clearAuthData();
            throw new Error('Sesión expirada');
        }

        const data = await response.json();
        setAccessToken(data.access);
        return data.access;
    } catch (error) {
        clearAuthData();
        throw error;
    }
};

/**
 * Obtener headers con autenticación
 * Si hay token, lo incluye; si no, headers básicos
 */
const getAuthHeaders = (isFormData = false) => {
    const token = getAccessToken();
    const headers = {};
    
    if (!isFormData) {
        headers['Content-Type'] = 'application/json';
    }
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
};

/**
 * Fetch con autenticación y refresh automático de token
 * 
 * @param {string} url - URL del endpoint
 * @param {Object} options - Opciones de fetch
 * @param {boolean} isFormData - Si es true, no establece Content-Type (para FormData)
 * @returns {Response} - Respuesta de fetch
 */
const authFetch = async (url, options = {}, isFormData = false) => {
    // Obtener headers con el token actual
    const headers = getAuthHeaders(isFormData);
    
    // Hacer la petición
    let response = await fetch(url, {
        ...options,
        headers: {
            ...headers,
            ...options.headers, // Permite sobrescribir headers específicos
        },
    });

    // Si el token expiró (401), intentar refrescar
    if (response.status === 401) {
        try {
            // Intentar refrescar el token
            await refreshAccessToken();
            
            // Obtener headers con el nuevo token
            const newHeaders = getAuthHeaders(isFormData);
            
            // Reintentar la petición original
            response = await fetch(url, {
                ...options,
                headers: {
                    ...newHeaders,
                    ...options.headers,
                },
            });
        } catch {
            // Si no se puede refrescar, redirigir al login
            clearAuthData();
            
            // Solo redirigir si estamos en una página del admin
            if (window.location.pathname.startsWith('/admin')) {
                window.location.href = '/admin/login';
            }
            
            throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
        }
    }

    // Si después de refrescar sigue dando 401, limpiar y redirigir
    if (response.status === 401) {
        clearAuthData();
        if (window.location.pathname.startsWith('/admin')) {
            window.location.href = '/admin/login';
        }
        throw new Error('No autorizado. Por favor, inicia sesión.');
    }

    return response;
};

/**
 * Servicio centralizado para llamadas API del admin
 * Todas las funciones incluyen autenticación JWT automática
 */
export const adminApi = {
    /**
     * Obtener estadísticas del dashboard
     */
    async getDashboardStats() {
        const response = await authFetch(`${BASE_URL}/admin/dashboard/`);
        if (!response.ok) throw new Error('Error al cargar estadísticas');
        const data = await response.json();
        return data.stats;
    },

    /**
     * Obtener listado de cotizaciones
     */
    async getCotizaciones() {
        const response = await authFetch(`${BASE_URL}/admin/cotizaciones/`);
        if (!response.ok) throw new Error('Error al cargar cotizaciones');
        return response.json();
    },

    /**
     * Obtener detalle de una cotización específica
     */
    async getCotizacionDetalle(id) {
        const response = await authFetch(`${BASE_URL}/admin/cotizaciones/${id}/`);
        if (!response.ok) throw new Error('Error al cargar detalle');
        return response.json();
    },

    /**
     * Descargar el recibo PDF de una cotización (solo admin).
     * Usa la instancia Axios compartida para reutilizar el refresh del JWT.
     * @returns {Promise<{blob: Blob, filename: string}>}
     */
    async descargarCotizacionPDF(id) {
        try {
            const response = await api.get(
                `/admin/cotizaciones/${id}/pdf/`,
                { responseType: 'blob' }
            );

            return {
                blob: response.data,
                filename: obtenerNombreArchivo(
                    response.headers?.['content-disposition'],
                    id
                ),
            };
        } catch (error) {
            throw new Error(await obtenerMensajeErrorDescarga(error));
        }
    },

    /**
     * Reenviar una cotización
     */
    async reenviarCotizacion(id) {
        const response = await authFetch(`${BASE_URL}/admin/cotizacion/${id}/reenviar/`, {
            method: 'POST'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al reenviar');
        return data;
    },

    /**
     * Cambiar estado de una cotización
     */
    async cambiarEstadoCotizacion(id, estado) {
        const response = await authFetch(`${BASE_URL}/admin/cotizacion/${id}/cambiar-estado/`, {
            method: 'POST',
            body: JSON.stringify({ estado })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al cambiar estado');
        return data;
    },

    /**
     * Obtener lista de productos (admin)
     */
    async getProductos() {
        const response = await authFetch(`${BASE_URL}/admin/productos-admin/`);
        if (!response.ok) throw new Error('Error al cargar productos');
        return response.json();
    },

    /**
     * Crear un nuevo producto
     * Usa FormData para permitir subida de imágenes
     */
    async crearProducto(productoData) {
        const response = await authFetch(
            `${BASE_URL}/admin/productos-admin/crear/`,
            { method: 'POST', body: productoData },
            true // isFormData = true
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al crear producto');
        return data;
    },

    /**
     * Actualizar un producto
     * Usa FormData para permitir subida de imágenes
     */
    async actualizarProducto(id, productoData) {
        const response = await authFetch(
            `${BASE_URL}/admin/productos-admin/${id}/`,
            { method: 'PUT', body: productoData },
            true // isFormData = true
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al actualizar producto');
        return data;
    },

    /**
     * Buscar cotizaciones para el admin (con items detallados)
     * Este endpoint es diferente al público, incluye todos los detalles
     */
    async buscarCotizacionesAdmin(params) {
        const queryString = new URLSearchParams(params).toString();
        const response = await authFetch(`${BASE_URL}/admin/buscar-cotizacion/?${queryString}`);
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al buscar cotizaciones');
        }
        return response.json();
    },
    
    /**
     * Buscar cotizaciones para el cliente (sin items - endpoint original)
     * NOTA: Este endpoint es público, no requiere autenticación
     */
    async buscarCotizacionesPublicas(params) {
        const queryString = new URLSearchParams(params).toString();
        const response = await fetch(`${BASE_URL}/admin/buscar-cotizacion/?${queryString}`);
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al buscar cotizaciones');
        }
        return response.json();
    },

        async getMarcas() {
        const response = await authFetch(`${BASE_URL}/admin/marcas/`);
        if (!response.ok) throw new Error('Error al cargar marcas');
        return response.json();
    },

    async crearMarca(marca) {
        const response = await authFetch(`${BASE_URL}/admin/marcas/crear/`, {
            method: 'POST',
            body: JSON.stringify({ marca })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al crear marca');
        return data;
    },

    async eliminarMarca(marca) {
        const response = await authFetch(`${BASE_URL}/admin/marcas/${encodeURIComponent(marca)}/eliminar/`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al eliminar marca');
        return data;
    },

    async crearModelo(marca, modelo, año) {
        const response = await authFetch(`${BASE_URL}/admin/modelos/crear/`, {
            method: 'POST',
            body: JSON.stringify({ marca, modelo, año })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al crear modelo');
        return data;
    },

    async eliminarModelo(motoId) {
        const response = await authFetch(`${BASE_URL}/admin/modelos/${motoId}/eliminar/`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al eliminar modelo');
        return data;
    },

    async getCarritosAntiguos() {
        const response = await authFetch(`${BASE_URL}/admin/carritos/limpiar/`);
        if (!response.ok) throw new Error('Error al obtener carritos antiguos');
        return response.json();
    },

    async limpiarCarritos() {
        const response = await authFetch(`${BASE_URL}/admin/carritos/limpiar/`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al limpiar carritos');
        return data;
    },

    async eliminarProducto(id) {
        const response = await authFetch(`${BASE_URL}/admin/productos/${id}/eliminar/`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al eliminar producto');
        return data;
    },
    async getStoreSchedule() {
        const response = await authFetch(`${BASE_URL}/admin/schedule/`);
        if (!response.ok) throw new Error('Error al cargar horarios');
        return response.json();
    },
    /* CREAR COTIZACION MANUAL Y VER ESTADO DE N8N */
    
    async crearCotizacionManual(data) {
        const response = await authFetch(`${BASE_URL}/admin/crear-cotizacion-manual/`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Error al crear cotización');
        return result;
    },

    /**
     * Buscar clientes registrados para autocompletar la cotización manual.
     * Devuelve una lista ligera: { id, nombre_completo, cedula, telefono, ... }.
     */
    async buscarClientes(search) {
        const params = new URLSearchParams({ search: search.trim() });
        const response = await authFetch(`${BASE_URL}/admin/clientes/?${params.toString()}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || result.detail || 'Error al buscar clientes');
        }

        return result.clientes || [];
    },

    async getListaProductosAdmin() {
        const response = await authFetch(`${BASE_URL}/admin/lista-productos/`, {
            method: 'GET'
        });
        if (!response.ok) throw new Error('Error al cargar productos');
        return response.json();
    },

    async toggleN8nConfig() {
        const response = await authFetch(`${BASE_URL}/admin/toggle-n8n/`, {
            method: 'POST'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al cambiar estado');
        return data;
    },

    /**
     * Configuración global (n8n + descuento de cumpleaños)
     */
    async getConfiguracionSistema() {
        const response = await authFetch(`${BASE_URL}/admin/configuracion/`);
        if (!response.ok) throw new Error('Error al cargar la configuración');
        return response.json();
    },

    /**
     * Actualizar el porcentaje global de descuento de cumpleaños
     */
    async actualizarDescuentoCumpleanos(porcentaje) {
        const response = await authFetch(`${BASE_URL}/admin/configuracion/`, {
            method: 'PATCH',
            body: JSON.stringify({
                porcentaje_descuento_cumpleanos: porcentaje
            })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(
                data.detail ||
                data.porcentaje_descuento_cumpleanos?.[0] ||
                'Error al actualizar el descuento'
            );
        }
        return data;
    },

    /**
     * Configuración de la tasa BCV manual
     */
    async getTasaBcvConfig() {
        const response = await authFetch(`${BASE_URL}/admin/configuracion-tasa/`);
        if (!response.ok) throw new Error('Error al cargar la tasa BCV');
        return response.json();
    },

    /**
     * Actualizar la tasa BCV manual y/o el switch "usar tasa manual"
     */
    async actualizarTasaBcvConfig(data) {
        const response = await authFetch(`${BASE_URL}/admin/configuracion-tasa/`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (!response.ok) {
            const detalle = result.tasa_bcv_manual?.[0]
                || result.usar_tasa_manual?.[0]
                || result.non_field_errors?.[0]
                || result.detail
                || 'Error al actualizar la tasa BCV';
            throw new Error(detalle);
        }
        return result;
    },

    async getN8nStatus() {
        // Esta ruta es pública, no usa authFetch
        const response = await fetch(`${BASE_URL}/n8n-status/`, { method: 'GET' });
        if (!response.ok) throw new Error('Error al obtener estado de n8n');
        return response.json();
    },

    /**
     * Actualizar horario de un día específico
     */
    async updateStoreSchedule(scheduleId, scheduleData) {
        const response = await authFetch(`${BASE_URL}/admin/schedule/${scheduleId}/`, {
            method: 'PUT',
            body: JSON.stringify(scheduleData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al actualizar horario');
        return data;
    },

    /**
     * Obtener horario público (sin autenticación)
     */
    async getPublicSchedule() {
        const response = await fetch(`${BASE_URL}/public/schedule/`);
        if (!response.ok) throw new Error('Error al cargar horario');
        return response.json();
    }
    };

/**
 * Servicio de autenticación
 */
export const authService = {
    /**
     * Iniciar sesión
     */
    async login(username, password) {
        const response = await fetch(`${BASE_URL}/auth/login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 403) {
                throw new Error('Solo los administradores pueden acceder a esta área');
            }
            if (response.status === 401) {
                throw new Error('Credenciales inválidas');
            }
            throw new Error(data.detail || data.error || 'Error al iniciar sesión');
        }

        // Guardar tokens en sessionStorage
        sessionStorage.setItem('access_token', data.access);
        sessionStorage.setItem('refresh_token', data.refresh);
        
        // Guardar datos del usuario
        if (data.user) {
            sessionStorage.setItem('admin_user', JSON.stringify(data.user));
        }

        return { success: true, user: data.user };
    },

    /**
     * Cerrar sesión
     */
    async logout() {
        try {
            const refresh = getRefreshToken();
            if (refresh) {
                await fetch(`${BASE_URL}/auth/logout/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refresh })
                });
            }
        } catch (error) {
            console.error('Error en logout:', error);
        } finally {
            clearAuthData();
        }
    },

    /**
     * Verificar si el usuario está autenticado
     */
    isAuthenticated() {
        const token = getAccessToken();
        if (!token) return false;

        try {
            // Decodificar el payload del JWT
            const payload = JSON.parse(atob(token.split('.')[1]));
            const now = Math.floor(Date.now() / 1000);
            
            // Verificar que no haya expirado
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

    /**
     * Verificar si el token es válido haciendo una petición al servidor
     */
    async verifyToken() {
        try {
            const token = getAccessToken();
            if (!token) return false;

            const response = await fetch(`${BASE_URL}/auth/verify/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token })
            });

            return response.ok;
        } catch {
            return false;
        }
    },

    /**
     * Obtener perfil del usuario
     */
    async getProfile() {
        const response = await authFetch(`${BASE_URL}/auth/profile/`);
        if (!response.ok) throw new Error('Error al obtener perfil');
        return response.json();
    }
};

export default adminApi;