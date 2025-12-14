import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActionArea,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Divider,
  Paper,
  useMediaQuery,
  useTheme,
  Stack,
} from '@mui/material';
import { 
  Visibility, 
  History, 
  Warning, 
  CheckCircle, 
  Cancel,
  DirectionsCar,
  CalendarMonth,
  ChevronRight,
  Close,
} from '@mui/icons-material';
import { getMisInspecciones } from '../../api/inspections';

const HistorialInspecciones = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inspecciones, setInspecciones] = useState([]);
  const [selectedInspeccion, setSelectedInspeccion] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Responsive
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getMisInspecciones();
        setInspecciones(data);
      } catch (err) {
        setError('Error al cargar el historial');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleVerDetalle = (inspeccion) => {
    setSelectedInspeccion(inspeccion);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedInspeccion(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDateShort = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEstadoColor = (estado) => {
    if (estado === 'APROBADA' || estado === 'APROBADO') return 'success';
    if (estado === 'NO_APROBADA' || estado === 'NO_APROBADO') return 'error';
    return 'warning';
  };

  const getMotivosNoAprobacion = (inspeccion) => {
    const motivos = [];
    
    // Verificar si el conductor no estaba apto
    if (inspeccion.reporte_salud_detalle && !inspeccion.reporte_salud_detalle.apto) {
      motivos.push({
        tipo: 'salud',
        mensaje: 'El conductor no estaba apto para conducir',
        icono: <Cancel color="error" />,
      });
    }
    
    // Verificar fallas críticas en respuestas
    if (inspeccion.respuestas && Array.isArray(inspeccion.respuestas)) {
      const fallasCriticas = inspeccion.respuestas.filter(resp => {
        const esRespuestaNegativa = resp.respuesta_texto?.toUpperCase() === 'NO';
        const esNivelAlto = resp.pregunta_detalle?.nivel_riesgo_detalle?.codigo === 'ALTO';
        const respuestaCorrectaEsSi = resp.pregunta_detalle?.respuesta_correcta_es_si !== false;
        return esRespuestaNegativa && esNivelAlto && respuestaCorrectaEsSi;
      });
      
      fallasCriticas.forEach(falla => {
        motivos.push({
          tipo: 'vehiculo',
          mensaje: `Falla crítica: ${falla.pregunta_detalle?.texto || 'Pregunta de vehículo'}`,
          icono: <Warning color="error" />,
        });
      });
    }
    
    return motivos;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Renderizar card individual para móvil
  const renderMobileCard = (inspeccion) => (
    <Card 
      key={inspeccion.id} 
      sx={{ 
        mb: 2,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <CardActionArea onClick={() => handleVerDetalle(inspeccion)}>
        <CardContent sx={{ p: 2 }}>
          {/* Header con fecha y estado */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CalendarMonth fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {formatDateShort(inspeccion.fecha)}
              </Typography>
            </Box>
            <Chip
              size="small"
              label={inspeccion.estado_calculado === 'APROBADA' ? 'Aprobada' : 'No Aprobada'}
              color={getEstadoColor(inspeccion.estado_calculado)}
              sx={{ fontWeight: 600 }}
            />
          </Box>

          {/* Vehículo */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <DirectionsCar color="primary" />
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>
                {inspeccion.vehiculo_detalle?.placa || '-'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {inspeccion.vehiculo_detalle?.marca} {inspeccion.vehiculo_detalle?.modelo}
              </Typography>
            </Box>
          </Box>

          {/* Estado de salud */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
            <Chip
              size="small"
              variant="outlined"
              icon={inspeccion.reporte_salud_detalle?.apto ? <CheckCircle /> : <Cancel />}
              label={inspeccion.reporte_salud_detalle?.apto ? 'Apto' : 'No Apto'}
              color={inspeccion.reporte_salud_detalle?.apto ? 'success' : 'error'}
            />
            <ChevronRight color="action" />
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: { xs: 2, sm: 3 } }}>
        <History color="primary" sx={{ fontSize: { xs: 24, sm: 28 } }} />
        <Typography variant={isMobile ? 'h6' : 'h5'} fontWeight={600}>
          Historial de Inspecciones
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Contenido */}
      {inspecciones.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <History sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography color="text.secondary">
              No tienes inspecciones registradas
            </Typography>
          </CardContent>
        </Card>
      ) : isMobile ? (
        /* Vista de Cards para móvil */
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {inspecciones.length} inspección(es)
          </Typography>
          {inspecciones.map(renderMobileCard)}
        </Box>
      ) : (
        /* Vista de Tabla para desktop */
        <Card>
          <CardContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Vehículo</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Salud</TableCell>
                    <TableCell align="center">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inspecciones.map((inspeccion) => (
                    <TableRow key={inspeccion.id} hover>
                      <TableCell>{formatDate(inspeccion.fecha)}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {inspeccion.vehiculo_detalle?.placa || '-'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {inspeccion.vehiculo_detalle?.marca} {inspeccion.vehiculo_detalle?.modelo}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={inspeccion.estado_calculado || 'PENDIENTE'}
                          color={getEstadoColor(inspeccion.estado_calculado)}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={inspeccion.reporte_salud_detalle?.apto ? 'APTO' : 'NO APTO'}
                          color={inspeccion.reporte_salud_detalle?.apto ? 'success' : 'error'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => handleVerDetalle(inspeccion)}
                          title="Ver detalle"
                        >
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Dialog de detalle - Fullscreen en móvil */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          pb: 1,
        }}>
          <Box>
            <Typography variant="h6">Detalle de Inspección</Typography>
            {selectedInspeccion && (
              <Typography variant="body2" color="text.secondary">
                {formatDate(selectedInspeccion.fecha)}
              </Typography>
            )}
          </Box>
          {isMobile && (
            <IconButton onClick={handleCloseDialog} edge="end">
              <Close />
            </IconButton>
          )}
        </DialogTitle>
        <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
          {selectedInspeccion && (
            <Stack spacing={3}>
              {/* Estado general */}
              <Box sx={{ textAlign: 'center', py: 1 }}>
                <Chip
                  icon={selectedInspeccion.estado_calculado === 'APROBADA' ? <CheckCircle /> : <Cancel />}
                  label={selectedInspeccion.estado_calculado === 'APROBADA' ? 'APROBADA' : 'NO APROBADA'}
                  color={getEstadoColor(selectedInspeccion.estado_calculado)}
                  sx={{ fontSize: '1rem', py: 2.5, px: 2 }}
                />
              </Box>

              {/* Motivos de no aprobación */}
              {(selectedInspeccion.estado_calculado === 'NO_APROBADA' || 
                selectedInspeccion.estado_calculado === 'NO_APROBADO') && (
                <Paper sx={{ p: 2, bgcolor: 'error.lighter', border: '1px solid', borderColor: 'error.light' }}>
                  <Typography variant="subtitle2" color="error.dark" gutterBottom fontWeight={600}>
                    ⚠️ Motivo de No Aprobación:
                  </Typography>
                  {getMotivosNoAprobacion(selectedInspeccion).map((motivo, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                      {motivo.icono}
                      <Typography variant="body2" color="error.dark">
                        {motivo.mensaje}
                      </Typography>
                    </Box>
                  ))}
                </Paper>
              )}

              {/* Info del vehículo */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <DirectionsCar color="primary" />
                  <Typography variant="subtitle2" color="text.secondary">
                    Vehículo
                  </Typography>
                </Box>
                <Typography variant="body1" fontWeight={500}>
                  {selectedInspeccion.vehiculo_detalle?.placa || '-'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedInspeccion.vehiculo_detalle?.marca} {selectedInspeccion.vehiculo_detalle?.modelo}
                </Typography>
              </Paper>

              {/* Estado de salud */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Estado de Salud
                </Typography>
                <Chip
                  icon={selectedInspeccion.reporte_salud_detalle?.apto ? <CheckCircle /> : <Cancel />}
                  label={selectedInspeccion.reporte_salud_detalle?.apto ? 'APTO' : 'NO APTO'}
                  color={selectedInspeccion.reporte_salud_detalle?.apto ? 'success' : 'error'}
                />
              </Paper>

              {/* Respuestas del vehículo */}
              {selectedInspeccion.respuestas && selectedInspeccion.respuestas.length > 0 && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Respuestas de Inspección ({selectedInspeccion.respuestas.length})
                  </Typography>
                  <Stack spacing={1} sx={{ mt: 1 }}>
                    {selectedInspeccion.respuestas.map((resp, index) => {
                      const esRespuestaNegativa = resp.respuesta_texto?.toUpperCase() === 'NO';
                      const esNivelAlto = resp.pregunta_detalle?.nivel_riesgo_detalle?.codigo === 'ALTO';
                      const esFallaCritica = esRespuestaNegativa && esNivelAlto;

                      return (
                        <Box 
                          key={resp.id || index}
                          sx={{
                            p: 1.5,
                            borderRadius: 1,
                            bgcolor: esFallaCritica ? 'error.lighter' : 'grey.50',
                            borderLeft: esFallaCritica ? '3px solid' : 'none',
                            borderColor: 'error.main',
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                            <Typography variant="body2" sx={{ flex: 1 }}>
                              {resp.pregunta_detalle?.texto || `Pregunta ${index + 1}`}
                            </Typography>
                            <Chip
                              size="small"
                              label={resp.respuesta_texto || resp.valor_respuesta || '-'}
                              color={resp.respuesta_texto?.toUpperCase() === 'SI' ? 'success' : 'warning'}
                              variant="outlined"
                            />
                          </Box>
                          {esFallaCritica && (
                            <Chip 
                              size="small" 
                              label="FALLA CRÍTICA" 
                              color="error" 
                              sx={{ mt: 1, fontSize: '0.7rem' }}
                            />
                          )}
                        </Box>
                      );
                    })}
                  </Stack>
                </Paper>
              )}

              {/* Observaciones */}
              {selectedInspeccion.observaciones_generales && (
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Observaciones
                  </Typography>
                  <Typography variant="body2">
                    {selectedInspeccion.observaciones_generales}
                  </Typography>
                </Paper>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={handleCloseDialog} 
            variant={isMobile ? 'contained' : 'text'}
            fullWidth={isMobile}
            size={isMobile ? 'large' : 'medium'}
          >
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HistorialInspecciones;
