import api from './axios';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

// Login - obtener tokens
export const login = async (username, password) => {
  // Usamos axios directo porque no necesitamos el interceptor para login
  const response = await axios.post(`${API_URL}/api/users/auth/login/`, {
    username,
    password,
  });
  return response.data;
};

// Obtener perfil del usuario actual
export const getProfile = async () => {
  const response = await api.get('/api/users/usuarios/perfil/');
  return response.data;
};

// Cambiar contraseña
export const changePassword = async (oldPassword, newPassword) => {
  const response = await api.post('/api/users/usuarios/cambiar_password/', {
    password_actual: oldPassword,
    password_nuevo: newPassword,
  });
  return response.data;
};

// Refrescar token
export const refreshToken = async (refresh) => {
  const response = await axios.post(`${API_URL}/api/users/auth/refresh/`, {
    refresh,
  });
  return response.data;
};

// Logout - limpiar tokens locales
export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

