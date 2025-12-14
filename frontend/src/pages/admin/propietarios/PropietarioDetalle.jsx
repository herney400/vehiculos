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
  Avatar,
} from '@mui/material';
import {
  Business,
  Person,
  Badge,
  Phone,
  Email,
  LocationOn,
  DirectionsCar,
  Edit,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';

const PropietarioDetalle = ({ open, onClose, propietario, onEditar }) => {
  if (!propietario) return null;

  const InfoItem = ({ icon, label, value }) => (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
      <Box sx={{ color: 'primary.main', mt: 0.5 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        <Typography variant="body1">{value || '-'}</Typography>
      </Box>
    </Box>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: propietario.activo 
                ? (propietario.tipo === 'EMPRESA' ? 'primary.main' : 'secondary.main')
                : 'grey.400',
            }}
          >
            {propietario.tipo === 'EMPRESA' ? (
              <Business sx={{ fontSize: 28 }} />
            ) : (
              <Person sx={{ fontSize: 28 }} />
            )}
          </Avatar>
          <Box>
            <Typography variant="h6">{propietario.nombre}</Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
              <Chip
                size="small"
                label={propietario.tipo === 'EMPRESA' ? 'Empresa' : 'Persona Natural'}
                color={propietario.tipo === 'EMPRESA' ? 'primary' : 'secondary'}
                variant="outlined"
              />
              <Chip
                size="small"
                icon={propietario.activo ? <CheckCircle /> : <Cancel />}
                label={propietario.activo ? 'Activo' : 'Inactivo'}
                color={propietario.activo ? 'success' : 'default'}
                variant={propietario.activo ? 'filled' : 'outlined'}
              />
            </Box>
          </Box>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box sx={{ py: 1 }}>
          <InfoItem
            icon={<Badge />}
            label={propietario.tipo === 'EMPRESA' ? 'NIT' : 'Cédula'}
            value={propietario.documento}
          />
          <InfoItem
            icon={<Phone />}
            label="Teléfono"
            value={propietario.telefono}
          />
          <InfoItem
            icon={<Email />}
            label="Email"
            value={propietario.email}
          />
          <InfoItem
            icon={<LocationOn />}
            label="Dirección"
            value={propietario.direccion}
          />
          <InfoItem
            icon={<DirectionsCar />}
            label="Vehículos Registrados"
            value={`${propietario.cantidad_vehiculos || 0} vehículo(s)`}
          />
        </Box>

        {propietario.fecha_creacion && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary">
              Fecha de registro: {new Date(propietario.fecha_creacion).toLocaleDateString('es-ES', {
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
        <Button onClick={onClose}>Cerrar</Button>
        <Button variant="contained" startIcon={<Edit />} onClick={onEditar}>
          Editar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PropietarioDetalle;









