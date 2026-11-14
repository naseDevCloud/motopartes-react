/**
 * Almacenamiento seguro para tokens de autenticación
 * Centraliza el manejo de sessionStorage para tokens
 */

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'admin_user';

/**
 * Guardar token de acceso
 */
export const setAccessToken = (token) => {
  if (token) {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
  }
};

/**
 * Obtener token de acceso
 */
export const getAccessToken = () => {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
};

/**
 * Guardar refresh token
 */
export const setRefreshToken = (token) => {
  if (token) {
    sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
  }
};

/**
 * Obtener refresh token
 */
export const getRefreshToken = () => {
  return sessionStorage.getItem(REFRESH_TOKEN_KEY);
};

/**
 * Guardar ambos tokens a la vez
 */
export const setTokens = (access, refresh) => {
  setAccessToken(access);
  setRefreshToken(refresh);
};

/**
 * Guardar datos del usuario
 */
export const setUserData = (user) => {
  try {
    if (user) {
      sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  } catch {
    sessionStorage.removeItem(USER_KEY);
  }
};

/**
 * Obtener datos del usuario
 */
export const getUserData = () => {
  const userData = sessionStorage.getItem(USER_KEY);
  if (!userData) return null;
  
  try {
    return JSON.parse(userData);
  } catch {
    sessionStorage.removeItem(USER_KEY);
    return null;
  }
};

/**
 * Limpiar todas las credenciales
 */
export const clearCredentials = () => {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

/**
 * Verificar si hay sesión activa
 */
export const isAuthenticated = () => {
  const token = getAccessToken();
  if (!token) return false;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const now = Math.floor(Date.now() / 1000);
    return payload.exp > now;
  } catch {
    return false;
  }
};

/**
 * Verificar si el token está expirado
 */
export const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp * 1000;
    return Date.now() >= expiry - 5000;
  } catch {
    return true;
  }
};

/**
 * Redirigir al login si el token expiró
 */
export const handleSessionExpired = () => {
  clearCredentials();

  if (typeof window === 'undefined') return;

  // Notificar a AuthContext (clientes) para que limpie su estado
  window.dispatchEvent(new Event('auth:logout'));

  if (window.location.pathname.startsWith('/admin')) {
    window.location.href = '/admin/login';
  }
};