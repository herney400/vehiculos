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
  Person,
  Email,
  Phone,
  Badge,
  AdminPanelSettings,
  DirectionsCar,
  Edit,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { getAsignacionesPorConductor } from '../../../api/fleet';

const UsuarioDetalle = ({ open, onClose, usuario, onEditar }) => {
  const [vehiculosAsignados, setVehiculosAsignados] = useState([]);

  const esConductor = usuario?.rol_detalle?.codigo === 'CONDUCTOR' || usuario?.rol?.codigo === 'CONDUCTOR';

  useEffect(() => {
    if (open && usuario && esConductor) {
      fetchAsignaciones();
    }
  }, [open, usuario, esConductor]);

  const fetchAsignaciones = async () => {
    try {
      const data = await getAsignacionesPorConductor(usuario.id);
      const asignaciones = Array.isArray(data) ? data : data.results || [];
      setVehiculosAsignados(asignaciones);
    } catch (err) {
      console.error('Error fetching asignaciones:', err);
    }
  };

  if (!usuario) return null;

  const getRolColor = () => {
    const codigo = usuario.rol_detalle?.codigo || usuario.rol?.codigo;
    return codigo === 'ADMIN' ? 'primary' : 'secondary';
  };

  const getRolIcon = () => {
    const codigo = usuario.rol_detalle?.codigo || usuario.rol?.codigo;
    return codigo === 'ADMIN' ? <AdminPanelSettings /> : <DirectionsCar />;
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
    <Dialog open={open} onClose={onClose} maxWidth={esConductor ? "md" : "sm"} fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: usuario.activo ? 'primary.main' : 'grey.400',
            }}
          >
            {usuario.first_name?.[0]?.toUpperCase() || usuario.username?.[0]?.toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h6">
              {usuario.first_name} {usuario.last_name}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Chip
                size="small"
                icon={getRolIcon()}
                label={usuario.rol_detalle?.nombre || 'Sin rol'}
                color={getRolColor()}
              />
              <Chip
                size="small"
                icon={usuario.activo ? <CheckCircle /> : <Cancel />}
                label={usuario.activo ? 'Activo' : 'Inactivo'}
                color={usuario.activo ? 'success' : 'default'}
                variant={usuario.activo ? 'filled' : 'outlined'}
              />
            </Box>
          </Box>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Grid container spacing={3}>
          {/* Información del usuario */}
          <Grid item xs={12} md={esConductor ? 6 : 12}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Información del Usuario
            </Typography>
            <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={6}>
                  <InfoItem
                    icon={<Person />}
                    label="Usuario"
                    value={`@${usuario.username}`}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InfoItem
                    icon={<Email />}
                    label="Email"
                    value={usuario.email}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InfoItem
                    icon={<Phone />}
                    label="Teléfono"
                    value={usuario.telefono}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InfoItem
                    icon={<Badge />}
                    label="Documento de Identidad"
                    value={usuario.documento_identidad}
                  />
                </Grid>
              </Grid>
            </Box>
          </Grid>

          {/* Vehículos Asignados (solo para conductores - solo lectura) */}
          {esConductor && (
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Vehículos Asignados
              </Typography>
              <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1, minHeight: 200 }}>
                {vehiculosAsignados.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <DirectionsCar sx={{ fontSize: 48, color: 'text.disabled' }} />
                    <Typography variant="body2" color="text.secondary">
                      No hay vehículos asignados
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Use el botón "Editar" para asignar vehículos
                    </Typography>
                  </Box>
                ) : (
                  <List dense>
                    {vehiculosAsignados.map((asignacion) => (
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
                          <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                            <DirectionsCar sx={{ fontSize: 20 }} />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={asignacion.vehiculo_detalle?.placa || 'Vehículo'}
                          secondary={`${asignacion.vehiculo_detalle?.marca || ''} ${asignacion.vehiculo_detalle?.modelo || ''}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Box>
            </Grid>
          )}
        </Grid>

        {usuario.date_joined && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary">
              Fecha de registro: {new Date(usuario.date_joined).toLocaleDateString('es-ES', {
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

export default UsuarioDetalle;
