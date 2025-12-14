import api from './axios';

// ==================== MAESTROS ====================

// Tipos de Respuesta
export const getTiposRespuesta = async () => {
  const response = await api.get('/api/inspections/tipos-respuesta/');
  return response.data;
};

export const createTipoRespuesta = async (data) => {
  const response = await api.post('/api/inspections/tipos-respuesta/', data);
  return response.data;
};

export const updateTipoRespuesta = async (id, data) => {
  const response = await api.patch(`/api/inspections/tipos-respuesta/${id}/`, data);
  return response.data;
};

export const deleteTipoRespuesta = async (id) => {
  const response = await api.delete(`/api/inspections/tipos-respuesta/${id}/`);
  return response.data;
};

// Niveles de Riesgo
export const getNivelesRiesgo = async () => {
  const response = await api.get('/api/inspections/niveles-riesgo/');
  return response.data;
};

export const createNivelRiesgo = async (data) => {
  const response = await api.post('/api/inspections/niveles-riesgo/', data);
  return response.data;
};

export const updateNivelRiesgo = async (id, data) => {
  const response = await api.patch(`/api/inspections/niveles-riesgo/${id}/`, data);
  return response.data;
};

export const deleteNivelRiesgo = async (id) => {
  const response = await api.delete(`/api/inspections/niveles-riesgo/${id}/`);
  return response.data;
};

// Grupos de Tipo
export const getGruposTipo = async () => {
  const response = await api.get('/api/inspections/grupos-tipo/');
  return response.data;
};

export const createGrupoTipo = async (data) => {
  const response = await api.post('/api/inspections/grupos-tipo/', data);
  return response.data;
};

export const updateGrupoTipo = async (id, data) => {
  const response = await api.patch(`/api/inspections/grupos-tipo/${id}/`, data);
  return response.data;
};

export const deleteGrupoTipo = async (id) => {
  const response = await api.delete(`/api/inspections/grupos-tipo/${id}/`);
  return response.data;
};

// ==================== PREGUNTAS ====================

export const getPreguntas = async (params = {}) => {
  const response = await api.get('/api/inspections/preguntas/', { params });
  return response.data;
};

export const getPregunta = async (id) => {
  const response = await api.get(`/api/inspections/preguntas/${id}/`);
  return response.data;
};

export const createPregunta = async (data) => {
  const response = await api.post('/api/inspections/preguntas/', data);
  return response.data;
};

export const updatePregunta = async (id, data) => {
  const response = await api.patch(`/api/inspections/preguntas/${id}/`, data);
  return response.data;
};

export const deletePregunta = async (id) => {
  const response = await api.delete(`/api/inspections/preguntas/${id}/`);
  return response.data;
};

// Obtener preguntas por ámbito
export const getPreguntasSalud = async () => {
  const response = await api.get('/api/inspections/preguntas/salud/');
  return response.data;
};

export const getPreguntasVehiculo = async () => {
  const response = await api.get('/api/inspections/preguntas/vehiculo/');
  return response.data;
};

// ==================== REPORTES DE SALUD ====================

export const getReportesSalud = async (params = {}) => {
  const response = await api.get('/api/inspections/reportes-salud/', { params });
  return response.data;
};

export const getReporteSalud = async (id) => {
  const response = await api.get(`/api/inspections/reportes-salud/${id}/`);
  return response.data;
};

export const getMisReportesSalud = async () => {
  const response = await api.get('/api/inspections/reportes-salud/mis_reportes/');
  return response.data;
};

// ==================== INSPECCIONES ====================

export const getInspecciones = async (params = {}) => {
  const response = await api.get('/api/inspections/inspecciones/', { params });
  return response.data;
};

export const getInspeccion = async (id) => {
  const response = await api.get(`/api/inspections/inspecciones/${id}/`);
  return response.data;
};

export const getMisInspecciones = async () => {
  const response = await api.get('/api/inspections/inspecciones/mis_inspecciones/');
  return response.data;
};

// ==================== FLUJO DE INSPECCIÓN (CONDUCTOR) ====================

// Paso 1: Obtener vehículos asignados
export const getVehiculosParaInspeccion = async () => {
  const response = await api.get('/api/inspections/flujo/vehiculos/');
  return response.data;
};

// Paso 2: Obtener preguntas de salud
export const getPreguntasSaludFlow = async () => {
  const response = await api.get('/api/inspections/flujo/preguntas-salud/');
  return response.data;
};

// Paso 3: Obtener preguntas del vehículo
export const getPreguntasVehiculoFlow = async () => {
  const response = await api.get('/api/inspections/flujo/preguntas-vehiculo/');
  return response.data;
};

// Paso 4: Enviar inspección completa
export const enviarInspeccion = async (data) => {
  const response = await api.post('/api/inspections/flujo/realizar/', data);
  return response.data;
};

// ==================== RESPUESTAS ====================

export const getRespuestas = async (params = {}) => {
  const response = await api.get('/api/inspections/respuestas/', { params });
  return response.data;
};
