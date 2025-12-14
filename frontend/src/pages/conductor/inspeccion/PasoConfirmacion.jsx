import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Divider,
  TextField,
  Chip,
  List,
  ListItem,
  ListItemText,
  Alert,
} from '@mui/material';
import {
  DirectionsCar,
  HealthAndSafety,
  Checklist,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';

const PasoConfirmacion = ({ formData, setFormData, preguntasSalud, preguntasVehiculo, tieneAdvertencia }) => {
  const { vehiculoSeleccionado, respuestas_salud, respuestas_vehiculo, apto } = formData;

  // Función para obtener el texto de la respuesta
  const getRespuestaTexto = (preguntaId, respuestas, preguntas) => {
    const respuesta = respuestas.find((r) => r.pregunta_id === preguntaId);
    return respuesta?.valor || 'Sin responder';
  };

  // Función para determinar el color según la respuesta
  const getRespuestaColor = (valor) => {
    const positivas = ['SI', 'BUENO', 'OK', 'true', 'EXCELENTE'];
    const negativas = ['NO', 'MALO', 'false', 'DEFICIENTE'];

    if (positivas.includes(valor?.toUpperCase?.())) return 'success';
    if (negativas.includes(valor?.toUpperCase?.())) return 'error';
    return 'default';
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Resumen de la Inspección
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Revisa la información antes de enviar
      </Typography>

      {tieneAdvertencia && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" fontWeight={600}>
            ⚠️ Esta inspección se guardará con estado NO APROBADA
          </Typography>
          <Typography variant="body2">
            Se detectaron condiciones que impiden la operación normal.
            El registro quedará guardado para auditoría.
          </Typography>
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Vehículo seleccionado */}
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <DirectionsCar color="primary" />
                <Typography variant="subtitle1" fontWeight={600}>
                  Vehículo
                </Typography>
              </Box>
              {vehiculoSeleccionado ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box>
                    <Typography variant="h6">{vehiculoSeleccionado.placa}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {vehiculoSeleccionado.marca} {vehiculoSeleccionado.modelo}
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Typography color="error">No se seleccionó vehículo</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Reporte de Salud */}
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <HealthAndSafety color="primary" />
                <Typography variant="subtitle1" fontWeight={600}>
                  Reporte de Salud
                </Typography>
                <Chip
                  size="small"
                  label={apto ? 'APTO' : 'NO APTO'}
                  color={apto ? 'success' : 'error'}
                  icon={apto ? <CheckCircle /> : <Cancel />}
                />
              </Box>

              <List dense>
                {preguntasSalud.map((pregunta) => (
                  <ListItem key={pregunta.id} sx={{ px: 0 }}>
                    <ListItemText
                      primary={pregunta.texto}
                      secondary={
                        <Chip
                          size="small"
                          label={getRespuestaTexto(pregunta.id, respuestas_salud, preguntasSalud)}
                          color={getRespuestaColor(
                            getRespuestaTexto(pregunta.id, respuestas_salud, preguntasSalud)
                          )}
                          sx={{ mt: 0.5 }}
                        />
                      }
                    />
                  </ListItem>
                ))}
              </List>

              {formData.observaciones_salud && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Observaciones:
                  </Typography>
                  <Typography variant="body2">
                    {formData.observaciones_salud}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Inspección del Vehículo */}
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Checklist color="primary" />
                <Typography variant="subtitle1" fontWeight={600}>
                  Inspección del Vehículo
                </Typography>
              </Box>

              <List dense sx={{ maxHeight: 300, overflow: 'auto' }}>
                {preguntasVehiculo.map((pregunta) => (
                  <ListItem key={pregunta.id} sx={{ px: 0 }}>
                    <ListItemText
                      primary={
                        <Typography variant="body2">
                          {pregunta.texto}
                        </Typography>
                      }
                      secondary={
                        <Chip
                          size="small"
                          label={getRespuestaTexto(pregunta.id, respuestas_vehiculo, preguntasVehiculo)}
                          color={getRespuestaColor(
                            getRespuestaTexto(pregunta.id, respuestas_vehiculo, preguntasVehiculo)
                          )}
                          sx={{ mt: 0.5 }}
                        />
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Observaciones generales */}
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Observaciones Generales (opcional)
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Agrega cualquier observación adicional sobre la inspección..."
                value={formData.observaciones_generales}
                onChange={(e) =>
                  setFormData({ ...formData, observaciones_generales: e.target.value })
                }
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PasoConfirmacion;

