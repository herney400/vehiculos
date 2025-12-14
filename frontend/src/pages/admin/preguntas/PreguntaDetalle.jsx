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
  Grid,
  Paper,
} from '@mui/material';
import {
  QuestionAnswer,
  HealthAndSafety,
  DirectionsCar,
  CheckCircle,
  Cancel,
  Warning,
} from '@mui/icons-material';

const PreguntaDetalle = ({ open, onClose, pregunta }) => {
  if (!pregunta) return null;

  const getAmbitoInfo = (ambito) => {
    if (ambito === 'SALUD') {
      return { icon: <HealthAndSafety />, label: 'Salud del Conductor', color: 'info' };
    }
    return { icon: <DirectionsCar />, label: 'Estado del Vehículo', color: 'primary' };
  };

  const ambitoInfo = getAmbitoInfo(pregunta.ambito);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <QuestionAnswer color="primary" />
          <Typography variant="h6">Detalle de Pregunta</Typography>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Texto de la pregunta */}
          <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
            <Typography variant="body1" fontWeight={500}>
              {pregunta.texto}
            </Typography>
          </Paper>

          {/* Info básica */}
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Ámbito
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  icon={ambitoInfo.icon}
                  label={ambitoInfo.label}
                  color={ambitoInfo.color}
                  size="small"
                />
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Nivel de Riesgo
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                {pregunta.nivel_riesgo_detalle ? (
                  <Chip
                    icon={pregunta.nivel_riesgo_detalle.codigo === 'ALTO' ? <Warning /> : <CheckCircle />}
                    label={pregunta.nivel_riesgo_detalle.nombre}
                    color={pregunta.nivel_riesgo_detalle.codigo === 'ALTO' ? 'error' : 'success'}
                    size="small"
                  />
                ) : (
                  <Chip size="small" label="Sin asignar" color="warning" variant="outlined" />
                )}
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Tipo de Respuesta
              </Typography>
              {pregunta.tipo_respuesta_detalle ? (
                <Chip
                  size="small"
                  label={pregunta.tipo_respuesta_detalle.nombre}
                  color="primary"
                  variant="outlined"
                />
              ) : (
                <Chip size="small" label="Sin asignar" color="warning" variant="outlined" />
              )}
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Orden
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {pregunta.orden || 0}
              </Typography>
            </Grid>
          </Grid>

          {/* Grupo */}
          {pregunta.grupo_tipo_detalle && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                Grupo/Categoría
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {pregunta.grupo_tipo_detalle.nombre}
              </Typography>
            </Box>
          )}

          {/* Opciones de Lista */}
          {pregunta.opciones_lista?.opciones && pregunta.opciones_lista.opciones.length > 0 && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                Opciones de Respuesta
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                {pregunta.opciones_lista.opciones.map((opcion, index) => (
                  <Chip key={index} label={opcion} size="small" variant="outlined" color="info" />
                ))}
              </Box>
            </Box>
          )}

          {/* Respuesta correcta */}
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Configuración de Respuesta
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {pregunta.respuesta_correcta_es_si ? (
                <>
                  <CheckCircle color="success" fontSize="small" />
                  <Typography variant="body2">
                    <strong>SI</strong> es la respuesta correcta/positiva
                  </Typography>
                </>
              ) : (
                <>
                  <Cancel color="warning" fontSize="small" />
                  <Typography variant="body2">
                    <strong>NO</strong> es la respuesta correcta/positiva
                  </Typography>
                </>
              )}
            </Box>
            {pregunta.nivel_riesgo_detalle?.bloquea_operacion && (
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="error" fontSize="small" />
                <Typography variant="caption" color="error">
                  Una respuesta incorrecta bloquea la operación
                </Typography>
              </Box>
            )}
          </Paper>

          {/* Estado */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Estado:
            </Typography>
            <Chip
              size="small"
              label={pregunta.activa ? 'Activa' : 'Inactiva'}
              color={pregunta.activa ? 'success' : 'default'}
            />
          </Box>

          {/* Fechas */}
          <Box sx={{ display: 'flex', gap: 4 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Creada
              </Typography>
              <Typography variant="body2">
                {pregunta.fecha_creacion
                  ? new Date(pregunta.fecha_creacion).toLocaleDateString('es-ES')
                  : '-'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Última modificación
              </Typography>
              <Typography variant="body2">
                {pregunta.fecha_modificacion
                  ? new Date(pregunta.fecha_modificacion).toLocaleDateString('es-ES')
                  : '-'}
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default PreguntaDetalle;

