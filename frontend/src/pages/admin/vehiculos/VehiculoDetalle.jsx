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
  Grid,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
} from '@mui/material';
import {
  DirectionsCar,
  LocationOn,
  Speed,
  CalendarMonth,
  ColorLens,
  Tag,
  Edit,
  CheckCircle,
  Cancel,
  Build,
  Person,
  Business,
} from '@mui/icons-material';
import { getAsignacionesPorVehiculo } from '../../../api/fleet';

const VehiculoDetalle = ({ open, onClose, vehiculo, onEditar }) => {
  const [conductoresAsignados, setConductoresAsignados] = useState([]);

  useEffect(() => {
    if (open && vehiculo) {
      fetchAsignaciones();
    }
  }, [open, vehiculo]);

  const fetchAsignaciones = async () => {
    try {
      const data = await getAsignacionesPorVehiculo(vehiculo.id);
      const asignaciones = Array.isArray(data) ? data : data.results || [];
      setConductoresAsignados(asignaciones);
    } catch (err) {
      console.error('Error fetching asignaciones:', err);
    }
  };

  if (!vehiculo) return null;

  const getEstadoColor = () => {
    switch (vehiculo.estado_operativo) {
      case 'OPERATIVO':
        return 'success';
      case 'NO_OPERATIVO':
        return 'error';
      default:
        return 'default';
    }
  };

  const getEstadoLabel = () => {
    switch (vehiculo.estado_operativo) {
      case 'OPERATIVO':
        return 'Operativo';
      case 'NO_OPERATIVO':
        return 'No Operativo';
      default:
        return vehiculo.estado_operativo;
    }
  };

  const InfoItem = ({ icon, label, value }) => (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
      <Box sx={{ color: 'primary.main', mt: 0.5 }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body1">
          {value || '-'}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: vehiculo.activo ? 'primary.main' : 'grey.400',
            }}
          >
            <DirectionsCar sx={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography variant="h6">
              {vehiculo.placa}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {vehiculo.marca} {vehiculo.modelo}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
              <Chip
                size="small"
                icon={vehiculo.estado_operativo === 'OPERATIVO' ? <CheckCircle /> : <Build />}
                label={getEstadoLabel()}
                color={getEstadoColor()}
              />
              <Chip
                size="small"
                icon={vehiculo.activo ? <CheckCircle /> : <Cancel />}
                label={vehiculo.activo ? 'Activo' : 'Inactivo'}
                color={vehiculo.activo ? 'success' : 'default'}
                variant={vehiculo.activo ? 'filled' : 'outlined'}
              />
            </Box>
          </Box>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Grid container spacing={3}>
          {/* Información del vehículo */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Información del Vehículo
            </Typography>
            <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <InfoItem
                    icon={<CalendarMonth />}
                    label="Año"
                    value={vehiculo.año}
                  />
                </Grid>
                <Grid item xs={6}>
                  <InfoItem
                    icon={<ColorLens />}
                    label="Color"
                    value={vehiculo.color}
                  />
                </Grid>
                <Grid item xs={6}>
                  <InfoItem
                    icon={<LocationOn />}
                    label="Sector"
                    value={vehiculo.sector_detalle?.nombre || 'Sin sector'}
                  />
                </Grid>
                <Grid item xs={6}>
                  <InfoItem
                    icon={<Speed />}
                    label="Kilometraje"
                    value={vehiculo.kilometraje ? `${vehiculo.kilometraje.toLocaleString()} km` : null}
                  />
                </Grid>
                {vehiculo.numero_interno && (
                  <Grid item xs={6}>
                    <InfoItem
                      icon={<Tag />}
                      label="Número Interno"
                      value={vehiculo.numero_interno}
                    />
                  </Grid>
                )}
                {vehiculo.propietario_detalle && (
                  <Grid item xs={6}>
                    <InfoItem
                      icon={<Business />}
                      label="Propietario"
                      value={vehiculo.propietario_detalle.nombre}
                    />
                  </Grid>
                )}
              </Grid>

              {vehiculo.observaciones && (
                <Box sx={{ mt: 2, p: 2, bgcolor: 'white', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary">
                    Observaciones
                  </Typography>
                  <Typography variant="body2">
                    {vehiculo.observaciones}
                  </Typography>
                </Box>
              )}
            </Box>
          </Grid>

          {/* Conductores Asignados (solo lectura) */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Conductores Asignados
            </Typography>
            <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1, minHeight: 200 }}>
              {conductoresAsignados.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Person sx={{ fontSize: 48, color: 'text.disabled' }} />
                  <Typography variant="body2" color="text.secondary">
                    No hay conductores asignados
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Use el botón "Editar" para asignar conductores
                  </Typography>
                </Box>
              ) : (
                <List dense>
                  {conductoresAsignados.map((asignacion) => (
                    <ListItem
                      key={asignacion.id}
                      sx={{
                        bgcolor: 'white',
                        borderRadius: 1,
                        mb: 1,
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
                          {asignacion.conductor_detalle?.first_name?.[0] || 'C'}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={asignacion.conductor_detalle?.nombre_completo || 'Conductor'}
                        secondary={`@${asignacion.conductor_detalle?.username || ''}`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          </Grid>
        </Grid>

        {vehiculo.fecha_creacion && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary">
              Fecha de registro: {new Date(vehiculo.fecha_creacion).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Typography>
          </Box>
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>
          Cerrar
        </Button>
        <Button
          variant="contained"
          startIcon={<Edit />}
          onClick={onEditar}
        >
          Editar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VehiculoDetalle;
