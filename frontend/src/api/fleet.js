import api from './axios';

// ==================== PROPIETARIOS ====================

export const getPropietarios = async (params = {}) => {
  const response = await api.get('/api/fleet/propietarios/', { params });
  return response.data;
};

export const getPropietario = async (id) => {
  const response = await api.get(`/api/fleet/propietarios/${id}/`);
  return response.data;
};

export const createPropietario = async (data) => {
  const response = await api.post('/api/fleet/propietarios/', data);
  return response.data;
};

export const updatePropietario = async (id, data) => {
  const response = await api.patch(`/api/fleet/propietarios/${id}/`, data);
  return response.data;
};

export const deletePropietario = async (id) => {
  const response = await api.delete(`/api/fleet/propietarios/${id}/`);
  return response.data;
};

// ==================== SECTORES ====================

export const getSectores = async (params = {}) => {
  const response = await api.get('/api/fleet/sectores/', { params });
  return response.data;
};

export const getSector = async (id) => {
  const response = await api.get(`/api/fleet/sectores/${id}/`);
  return response.data;
};

export const createSector = async (data) => {
  const response = await api.post('/api/fleet/sectores/', data);
  return response.data;
};

export const updateSector = async (id, data) => {
  const response = await api.patch(`/api/fleet/sectores/${id}/`, data);
  return response.data;
};

export const deleteSector = async (id) => {
  const response = await api.delete(`/api/fleet/sectores/${id}/`);
  return response.data;
};

// ==================== VEHÍCULOS ====================

export const getVehiculos = async (params = {}) => {
  const response = await api.get('/api/fleet/vehiculos/', { params });
  return response.data;
};

export const getVehiculo = async (id) => {
  const response = await api.get(`/api/fleet/vehiculos/${id}/`);
  return response.data;
};

export const createVehiculo = async (data) => {
  const response = await api.post('/api/fleet/vehiculos/', data);
  return response.data;
};

export const updateVehiculo = async (id, data) => {
  const response = await api.patch(`/api/fleet/vehiculos/${id}/`, data);
  return response.data;
};

export const deleteVehiculo = async (id) => {
  const response = await api.delete(`/api/fleet/vehiculos/${id}/`);
  return response.data;
};

// Cambiar estado del vehículo
export const cambiarEstadoVehiculo = async (id, estado) => {
  const response = await api.post(`/api/fleet/vehiculos/${id}/cambiar_estado/`, { estado });
  return response.data;
};

// Obtener mis vehículos asignados (conductor)
export const getMisVehiculos = async () => {
  const response = await api.get('/api/fleet/vehiculos/mis_vehiculos/');
  return response.data;
};

// ==================== ASIGNACIONES ====================

export const getAsignaciones = async (params = {}) => {
  const response = await api.get('/api/fleet/asignaciones/', { params });
  return response.data;
};

export const createAsignacion = async (data) => {
  const response = await api.post('/api/fleet/asignaciones/', data);
  return response.data;
};

export const updateAsignacion = async (id, data) => {
  const response = await api.patch(`/api/fleet/asignaciones/${id}/`, data);
  return response.data;
};

export const deleteAsignacion = async (id) => {
  const response = await api.delete(`/api/fleet/asignaciones/${id}/`);
  return response.data;
};

// Asignación masiva de vehículos
export const asignarMasivo = async (conductorId, vehiculosIds) => {
  const response = await api.post('/api/fleet/asignaciones/asignar_masivo/', {
    conductor_id: conductorId,
    vehiculos_ids: vehiculosIds,
  });
  return response.data;
};

// Obtener asignaciones de un vehículo específico
export const getAsignacionesPorVehiculo = async (vehiculoId) => {
  const response = await api.get('/api/fleet/asignaciones/', {
    params: { vehiculo: vehiculoId, activo: true }
  });
  return response.data;
};

// Obtener asignaciones de un conductor específico
export const getAsignacionesPorConductor = async (conductorId) => {
  const response = await api.get('/api/fleet/asignaciones/', {
    params: { conductor: conductorId, activo: true }
  });
  return response.data;
};

// Desactivar una asignación (soft delete)
export const desactivarAsignacion = async (id) => {
  const response = await api.patch(`/api/fleet/asignaciones/${id}/`, { activo: false });
  return response.data;
};
