import api from './axios';

// Obtener lista de usuarios (solo admin)
export const getUsers = async (params = {}) => {
  const response = await api.get('/api/users/usuarios/', { params });
  return response.data;
};

// Obtener un usuario por ID
export const getUser = async (id) => {
  const response = await api.get(`/api/users/usuarios/${id}/`);
  return response.data;
};

// Crear usuario (solo admin)
export const createUser = async (userData) => {
  const response = await api.post('/api/users/usuarios/', userData);
  return response.data;
};

// Actualizar usuario
export const updateUser = async (id, userData) => {
  const response = await api.patch(`/api/users/usuarios/${id}/`, userData);
  return response.data;
};

// Eliminar/Desactivar usuario
export const deleteUser = async (id) => {
  const response = await api.delete(`/api/users/usuarios/${id}/`);
  return response.data;
};

// Obtener lista de conductores
export const getConductores = async () => {
  const response = await api.get('/api/users/usuarios/conductores/');
  return response.data;
};

// Obtener roles
export const getRoles = async () => {
  const response = await api.get('/api/users/roles/');
  return response.data;
};

// Obtener lista de conductores activos (para asignaciones)
export const getConductoresActivos = async () => {
  const response = await api.get('/api/users/usuarios/conductores/');
  return response.data;
};
