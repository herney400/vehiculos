import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginApi, logout as logoutApi, getProfile } from '../api/auth';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Verificar si hay una sesión activa al cargar
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const savedUser = localStorage.getItem('user');

      if (token && savedUser) {
        try {
          // Verificar que el token sigue siendo válido
          const profile = await getProfile();
          setUser(profile);
        } catch (err) {
          // Token inválido, limpiar
          logoutApi();
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username, password) => {
    try {
      setError(null);
      setLoading(true);

      // Obtener tokens
      const tokens = await loginApi(username, password);
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);

      // Obtener perfil del usuario
      const profile = await getProfile();
      localStorage.setItem('user', JSON.stringify(profile));
      setUser(profile);

      return profile;
    } catch (err) {
      const message = err.response?.data?.detail || 'Error al iniciar sesión';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    logoutApi();
    setUser(null);
    setError(null);
  };

  // Verificar si el usuario tiene un rol específico
  // El API devuelve rol_detalle con el objeto completo del rol
  const hasRole = (roleCode) => {
    // Comparar con codigo (ADMIN, CONDUCTOR)
    const rol = user?.rol_detalle || user?.rol;
    return rol?.codigo === roleCode;
  };

  const isAdmin = () => hasRole('ADMIN');
  const isConductor = () => hasRole('CONDUCTOR');
  
  // Obtener el codigo del rol del usuario
  const getUserRole = () => {
    const rol = user?.rol_detalle || user?.rol;
    return rol?.codigo || null;
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    hasRole,
    isAdmin,
    isConductor,
    getUserRole,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

