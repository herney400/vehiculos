import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Alert,
  Avatar,
  Grid,
  Paper,
} from '@mui/material';
import {
  Assignment,
  Person,
  DirectionsCar,
  CheckCircle,
  Cancel,
  Warning,
  HealthAndSafety,
  QuestionAnswer,
} from '@mui/icons-material';
import { getInspeccion } from '../../../api/inspections';

const InspeccionDetalle = ({ open, onClose, inspeccion: inspeccionBasica }) => {
  const [inspeccion, setInspeccion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && inspeccionBasica?.id) {
      fetchDetalle();
    }
  }, [open, inspeccionBasica]);

  const fetchDetalle = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getInspeccion(inspeccionBasica.id);
      setInspeccion(data);
    } catch (err) {
      setError('Error al cargar el detalle');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!inspeccionBasica) return null;

  const formatFecha = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEstadoColor = (estado) => {
    if (estado === 'APROBADA' || estado === 'APROBADO') return 'success';
    if (estado === 'NO_APROBADA' || estado === 'NO_APROBADO') return 'error';
    return 'warning';
  };

  const getEstadoLabel = (estado) => {
    if (estado === 'APROBADA' || estado === 'APROBADO') return 'Aprobada';
    if (estado === 'NO_APROBADA' || estado === 'NO_APROBADO') return 'No Aprobada';
    return estado || 'Pendiente';
  };

  // Determinar fallas críticas
  const respuestas = inspeccion?.respuestas || [];
  const fallasCriticas = respuestas.filter(r => {
    const esRespuestaNegativa = r.respuesta_texto?.toUpperCase() === 'NO';
    const esNivelAlto = r.pregunta_detalle?.nivel_riesgo_detalle?.codigo === 'ALTO';
    const respuestaCorrectaEsSi = r.pregunta_detalle?.respuesta_correcta_es_si !== false;
    return esRespuestaNegativa && esNivelAlto && respuestaCorrectaEsSi;
  });

  const tieneFallasCriticas = fallasCriticas.length > 0;
  const noAptoSalud = inspeccion?.reporte_salud_detalle?.apto === false;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: getEstadoColor(inspeccionBasica.estado_calculado) + '.main' }}>
            <Assignment />
          </Avatar>
          <Box>
            <Typography variant="h6">
              Detalle de Inspección
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatFecha(inspeccionBasica.fecha)}
            </Typography>
          </Box>
          <Box sx={{ ml: 'auto' }}>
            <Chip
              icon={inspeccionBasica.estado_calculado === 'APROBADA' ? <CheckCircle /> : <Cancel />}
              label={getEstadoLabel(inspeccionBasica.estado_calculado)}
              color={getEstadoColor(inspeccionBasica.estado_calculado)}
            />
          </Box>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <Box>
            {/* Info general */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Person color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">Conductor</Typography>
                  </Box>
                  <Typography variant="body1" fontWeight={500}>
                    {inspeccionBasica.conductor_detalle?.first_name} {inspeccionBasica.conductor_detalle?.last_name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    @{inspeccionBasica.conductor_detalle?.username}
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <DirectionsCar color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">Vehículo</Typography>
                  </Box>
                  <Typography variant="body1" fontWeight={500}>
                    {inspeccionBasica.vehiculo_detalle?.placa}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {inspeccionBasica.vehiculo_detalle?.marca} {inspeccionBasica.vehiculo_detalle?.modelo}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* Motivo de No Aprobación */}
            {(inspeccionBasica.estado_calculado === 'NO_APROBADA' || inspeccionBasica.estado_calculado === 'NO_APROBADO') && (
              <Alert 
                severity="error" 
                sx={{ mb: 3 }}
                icon={<Warning />}
              >
                <Typography variant="subtitle2" fontWeight={600}>
                  Motivo de No Aprobación:
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2 }}>
                  {noAptoSalud && (
                    <li>El conductor no fue declarado apto en el reporte de salud</li>
                  )}
                  {tieneFallasCriticas && (
                    <li>Se detectaron {fallasCriticas.length} falla(s) crítica(s) en el vehículo</li>
                  )}
                </Box>
              </Alert>
            )}

            {/* Reporte de Salud */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <HealthAndSafety color={inspeccionBasica.reporte_salud_detalle?.apto ? 'success' : 'error'} />
                <Typography variant="subtitle1" fontWeight={600}>
                  Reporte de Salud
                </Typography>
                <Chip
                  size="small"
                  label={inspeccionBasica.reporte_salud_detalle?.apto ? 'APTO' : 'NO APTO'}
                  color={inspeccionBasica.reporte_salud_detalle?.apto ? 'success' : 'error'}
                />
              </Box>
              {inspeccionBasica.reporte_salud_detalle?.observaciones && (
                <Typography variant="body2" color="text.secondary" sx={{ ml: 4 }}>
                  Observaciones: {inspeccionBasica.reporte_salud_detalle.observaciones}
                </Typography>
              )}
            </Box>

            {/* Respuestas del Vehículo */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <QuestionAnswer color="primary" />
                <Typography variant="subtitle1" fontWeight={600}>
                  Respuestas de Inspección ({respuestas.length})
                </Typography>
              </Box>
              
              {respuestas.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ ml: 4 }}>
                  No hay respuestas registradas
                </Typography>
              ) : (
                <List dense sx={{ bgcolor: 'grey.50', borderRadius: 1, maxHeight: 300, overflow: 'auto' }}>
                  {respuestas.map((resp, index) => {
                    const esRespuestaNegativa = resp.respuesta_texto?.toUpperCase() === 'NO';
                    const esNivelAlto = resp.pregunta_detalle?.nivel_riesgo_detalle?.codigo === 'ALTO';
                    const respuestaCorrectaEsSi = resp.pregunta_detalle?.respuesta_correcta_es_si !== false;
                    const esFallaCritica = esRespuestaNegativa && esNivelAlto && respuestaCorrectaEsSi;

                    return (
                      <ListItem
                        key={resp.id || index}
                        sx={{
                          bgcolor: esFallaCritica ? 'error.lighter' : 'transparent',
                          borderLeft: esFallaCritica ? '4px solid' : 'none',
                          borderColor: 'error.main',
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          {esFallaCritica ? (
                            <Warning color="error" />
                          ) : resp.respuesta_texto?.toUpperCase() === 'SI' ? (
                            <CheckCircle color="success" fontSize="small" />
                          ) : (
                            <Cancel color="warning" fontSize="small" />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body2">
                                {resp.pregunta_detalle?.texto || `Pregunta ${index + 1}`}
                              </Typography>
                              {esFallaCritica && (
                                <Chip size="small" label="FALLA CRÍTICA" color="error" />
                              )}
                            </Box>
                          }
                          secondary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                              <Chip
                                size="small"
                                label={resp.respuesta_texto || '-'}
                                color={resp.respuesta_texto?.toUpperCase() === 'SI' ? 'success' : 'warning'}
                                variant="outlined"
                              />
                              {resp.pregunta_detalle?.nivel_riesgo_detalle && (
                                <Chip
                                  size="small"
                                  label={`Riesgo: ${resp.pregunta_detalle.nivel_riesgo_detalle.nombre}`}
                                  variant="outlined"
                                  color={esNivelAlto ? 'error' : 'default'}
                                />
                              )}
                            </Box>
                          }
                        />
                      </ListItem>
                    );
                  })}
                </List>
              )}
            </Box>

            {/* Observaciones generales */}
            {inspeccion?.observaciones_generales && (
              <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Observaciones Generales
                </Typography>
                <Typography variant="body2">
                  {inspeccion.observaciones_generales}
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default InspeccionDetalle;









