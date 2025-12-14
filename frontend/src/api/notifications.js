import api from './axios';

// Obtener todas las notificaciones (admin)
export const getNotificaciones = async (params = {}) => {
  const response = await api.get('/api/notifications/notificaciones/', { params });
  return response.data;
};

// Obtener mis notificaciones
export const getMisNotificaciones = async () => {
  const response = await api.get('/api/notifications/notificaciones/mis_notificaciones/');
  return response.data;
};

// Obtener notificaciones no leídas
export const getNoLeidas = async () => {
  const response = await api.get('/api/notifications/notificaciones/no_leidas/');
  return response.data;
};

// Obtener contador de no leídas
export const getContadorNoLeidas = async () => {
  const response = await api.get('/api/notifications/notificaciones/contador_no_leidas/');
  return response.data;
};

// Marcar una notificación como leída
export const marcarLeida = async (id) => {
  const response = await api.post(`/api/notifications/notificaciones/${id}/marcar_leida/`);
  return response.data;
};

// Marcar múltiples notificaciones como leídas
export const marcarMultiplesLeidas = async (ids) => {
  const response = await api.post('/api/notifications/notificaciones/marcar_multiples_leidas/', {
    notificaciones_ids: ids,
  });
  return response.data;
};

// Crear notificación (admin)
export const createNotificacion = async (data) => {
  const response = await api.post('/api/notifications/notificaciones/', data);
  return response.data;
};

// Eliminar notificación (admin)
export const deleteNotificacion = async (id) => {
  const response = await api.delete(`/api/notifications/notificaciones/${id}/`);
  return response.data;
};
