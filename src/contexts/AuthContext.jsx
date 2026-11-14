// contexts/AuthContext.jsx
// Contexto de autenticación de CLIENTES (JWT contra /api/auth/cliente/login/)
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
  const [initializing, setInitializing] = useState(true);

  /**
   * Sincroniza la sesión guardada con el backend.
   * Si el access token expiró, intenta refrescarlo antes de pedir /auth/me/.
   */
  const syncSession = useCallback(async () => {
    const token = getAccessToken();

    if (!token) {
      setUser(null);
      setInitializing(false);
      return;
    }

    try {
      if (isTokenExpired(token)) {
        await authService.refreshToken();
      }

      const me = await authService.getMe();
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    syncSession();
  }, [syncSession]);

  // Si el interceptor de api.js detecta un 401, secureStorage dispara este evento
  useEffect(() => {
    const handleLogoutEvent = () => setUser(null);

    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, []);

  const login = useCallback(async (username, password) => {
    const { user: loggedUser } = await authService.clienteLogin(username, password);
    setUser(loggedUser);
    return loggedUser;
  }, []);

  const register = useCallback(async (payload) => {
    const { user: newUser } = await authService.register(payload);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await authService.getMe();
    setUser(me);
    return me;
  }, []);

  const isAuthenticated = Boolean(user) && Boolean(getAccessToken());

  const value = useMemo(() => ({
    user,
    initializing,
    isAuthenticated,
    isStaff: Boolean(user?.is_staff),
    login,
    register,
    logout,
    refreshUser,
    syncSession,
  }), [user, initializing, isAuthenticated, login, register, logout, refreshUser, syncSession]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
