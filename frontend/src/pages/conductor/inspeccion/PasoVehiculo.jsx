import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Chip,
} from '@mui/material';
import { DirectionsCar, CheckCircle } from '@mui/icons-material';

const PasoVehiculo = ({ vehiculos, formData, setFormData }) => {
  const handleSelect = (vehiculo) => {
    setFormData({
      ...formData,
      vehiculo_id: vehiculo.id,
      vehiculoSeleccionado: vehiculo,
    });
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Selecciona el vehículo a inspeccionar
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Elige uno de tus vehículos asignados para realizar la inspección
      </Typography>

      {vehiculos.length === 0 ? (
        <Typography color="error">
          No tienes vehículos asignados. Contacta al administrador.
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {vehiculos.map((vehiculo) => (
            <Grid item xs={12} sm={6} md={4} key={vehiculo.id}>
              <Card
                sx={{
                  border: formData.vehiculo_id === vehiculo.id
                    ? '2px solid'
                    : '1px solid transparent',
                  borderColor: formData.vehiculo_id === vehiculo.id
                    ? 'primary.main'
                    : 'transparent',
                  transition: 'all 0.2s',
                }}
              >
                <CardActionArea onClick={() => handleSelect(vehiculo)}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      <DirectionsCar
                        sx={{
                          fontSize: 48,
                          color: vehiculo.estado === 'ACTIVO'
                            ? 'primary.main'
                            : 'text.disabled',
                        }}
                      />
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="h6" fontWeight={600}>
                            {vehiculo.placa}
                          </Typography>
                          {formData.vehiculo_id === vehiculo.id && (
                            <CheckCircle color="primary" fontSize="small" />
                          )}
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {vehiculo.marca} {vehiculo.modelo}
                        </Typography>
                        {vehiculo.año && (
                          <Typography variant="caption" color="text.secondary">
                            Año: {vehiculo.año}
                          </Typography>
                        )}
                        <Box sx={{ mt: 1 }}>
                          <Chip
                            size="small"
                            label={vehiculo.estado}
                            color={vehiculo.estado === 'ACTIVO' ? 'success' : 'warning'}
                          />
                        </Box>
                        {vehiculo.sector && (
                          <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                            Sector: {vehiculo.sector.nombre}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default PasoVehiculo;









