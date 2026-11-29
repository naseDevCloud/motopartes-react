// contexts/AuthContext.jsx
// Contexto de autenticación (clientes y panel admin).
// Reutiliza utils/secureStorage.js para que el interceptor de services/api.js
// siga inyectando el token en todas las peticiones.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authServices';
import { getAccessToken, getUserData, isTokenExpired } from '../utils/secureStorage';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }

  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getUserData());
  // Espejo reactivo del access token. Sin este estado, borrar los tokens de
  // sessionStorage no cambia nada en React y el NavBar conserva la sesión
  // anterior hasta que se recarga la página.
  const [token, setToken] = useState(() => getAccessToken());
  const [initializing, setInitializing] = useState(true);

  /**
   * Sincroniza la sesión guardada con el backend.
   * Si el access token expiró, intenta refrescarlo antes de pedir /auth/me/.
   */
  const syncSession = useCallback(async () => {
    const storedToken = getAccessToken();
    setToken(storedToken);

    if (!storedToken) {
      setUser(null);
      setInitializing(false);
      return;
    }

    try {
      if (isTokenExpired(storedToken)) {
        await authService.refreshToken();
      }

      const me = await authService.getMe();
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      // El refresh pudo renovar el token o el interceptor pudo limpiarlo.
      setToken(getAccessToken());
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    syncSession();
  }, [syncSession]);

  // Si el interceptor de api.js detecta un 401, secureStorage dispara este evento
  useEffect(() => {
    const handleLogoutEvent = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, []);

  const login = useCallback(async (username, password) => {
    const { user: loggedUser } = await authService.clienteLogin(username, password);
    setToken(getAccessToken());
    setUser(loggedUser);
    return loggedUser;
  }, []);

  const register = useCallback(async (payload) => {
    const { user: newUser } = await authService.register(payload);
    setToken(getAccessToken());
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      // Limpieza inmediata del contexto: aunque la petición falle,
      // authService.logout() ya borró las credenciales en su finally.
      // setUser(null) limpia también isStaff/isAdmin (son derivados).
      setUser(null);
      setToken(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await authService.getMe();
    setUser(me);
    return me;
  }, []);

  const isAuthenticated = Boolean(user) && Boolean(token);

  // El staff y los superusuarios comparten el mismo flujo administrativo.
  // `isStaff` se conserva por compatibilidad; los componentes nuevos deben
  // usar `isAdmin`, que cubre también cuentas superuser sin is_staff.
  const isAdmin = Boolean(user?.is_staff || user?.is_superuser);

  const value = useMemo(() => ({
    user,
    initializing,
    isAuthenticated,
    isStaff: Boolean(user?.is_staff),
    isAdmin,
    login,
    register,
    logout,
    refreshUser,
    syncSession,
  }), [user, initializing, isAuthenticated, isAdmin, login, register, logout, refreshUser, syncSession]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
