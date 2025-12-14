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
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
} from '@mui/material';
import {
  Map,
  DirectionsCar,
  Description,
  Edit,
  CheckCircle,
  Cancel,
  Add,
} from '@mui/icons-material';
import { getVehiculos, updateVehiculo } from '../../../api/fleet';

const SectorDetalle = ({ open, onClose, sector, onEditar, onActualizado }) => {
  const [vehiculosSector, setVehiculosSector] = useState([]);
  const [vehiculosDisponibles, setVehiculosDisponibles] = useState([]);
  const [vehiculosSeleccionados, setVehiculosSeleccionados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Cargar vehículos cuando se abre el modal
  useEffect(() => {
    if (open && sector) {
      fetchVehiculos();
    }
  }, [open, sector]);

  const fetchVehiculos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getVehiculos();
      const vehiculos = Array.isArray(data) ? data : data.results || [];
      
      // Separar vehículos del sector actual y disponibles
      const delSector = vehiculos.filter(v => {
        const sectorId = v.sector_detalle?.id || v.sector;
        return sectorId === sector.id;
      });
      
      const disponibles = vehiculos.filter(v => {
        const sectorId = v.sector_detalle?.id || v.sector;
        return sectorId !== sector.id && v.activo;
      });
      
      setVehiculosSector(delSector);
      setVehiculosDisponibles(disponibles);
      setVehiculosSeleccionados([]);
    } catch (err) {
      setError('Error al cargar vehículos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeleccionChange = (event) => {
    setVehiculosSeleccionados(event.target.value);
  };

  const handleAsignar = async () => {
    if (vehiculosSeleccionados.length === 0) return;

    try {
      setSaving(true);
      setError(null);

      // Actualizar cada vehículo seleccionado con el nuevo sector
      await Promise.all(
        vehiculosSeleccionados.map(vehiculoId =>
          updateVehiculo(vehiculoId, { sector: sector.id })
        )
      );

      // Recargar la lista
      await fetchVehiculos();
      
      // Notificar al padre para actualizar el contador
      if (onActualizado) {
        onActualizado();
      }
    } catch (err) {
      setError('Error al asignar vehículos');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!sector) return null;

  const getEstadoColor = (estado) => {
    return estado === 'OPERATIVO' ? 'success' : 'error';
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: sector.activo ? 'primary.main' : 'grey.400',
            }}
          >
            <Map sx={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography variant="h6">
              {sector.nombre}
            </Typography>
            {sector.codigo && (
              <Typography variant="body2" color="text.secondary">
                Código: {sector.codigo}
              </Typography>
            )}
            <Chip
              size="small"
              icon={sector.activo ? <CheckCircle /> : <Cancel />}
              label={sector.activo ? 'Activo' : 'Inactivo'}
              color={sector.activo ? 'success' : 'default'}
              variant={sector.activo ? 'filled' : 'outlined'}
              sx={{ mt: 0.5 }}
            />
          </Box>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Descripción */}
        {sector.descripcion && (
          <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Description fontSize="small" color="action" />
              <Typography variant="caption" color="text.secondary">
                Descripción
              </Typography>
            </Box>
            <Typography variant="body2">
              {sector.descripcion}
            </Typography>
          </Box>
        )}

        {/* Lista de vehículos del sector */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <DirectionsCar fontSize="small" />
            Vehículos en este sector ({vehiculosSector.length})
          </Typography>
          
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress size={24} />
            </Box>
          ) : vehiculosSector.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center', bgcolor: 'grey.50', borderRadius: 1 }}>
              No hay vehículos asignados a este sector
            </Typography>
          ) : (
            <List dense sx={{ bgcolor: 'grey.50', borderRadius: 1, maxHeight: 200, overflow: 'auto' }}>
              {vehiculosSector.map((vehiculo) => (
                <ListItem key={vehiculo.id}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <DirectionsCar fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="body2" fontWeight={500}>
                        {vehiculo.placa}
                      </Typography>
                    }
                    secondary={`${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.año})`}
                  />
                  <Chip
                    size="small"
                    label={vehiculo.estado_operativo === 'OPERATIVO' ? 'Operativo' : 'No Operativo'}
                    color={getEstadoColor(vehiculo.estado_operativo)}
                    sx={{ ml: 1 }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Agregar vehículos */}
        <Box>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Add fontSize="small" />
            Agregar vehículos a este sector
          </Typography>
          
          {vehiculosDisponibles.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center', bgcolor: 'grey.50', borderRadius: 1 }}>
              No hay vehículos disponibles para agregar
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
              <FormControl fullWidth size="small">
                <InputLabel>Seleccionar vehículos</InputLabel>
                <Select
                  multiple
                  value={vehiculosSeleccionados}
                  onChange={handleSeleccionChange}
                  input={<OutlinedInput label="Seleccionar vehículos" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((id) => {
                        const v = vehiculosDisponibles.find(veh => veh.id === id);
                        return v ? (
                          <Chip key={id} size="small" label={v.placa} />
                        ) : null;
                      })}
                    </Box>
                  )}
                >
                  {vehiculosDisponibles.map((vehiculo) => (
                    <MenuItem key={vehiculo.id} value={vehiculo.id}>
                      <Checkbox checked={vehiculosSeleccionados.includes(vehiculo.id)} />
                      <ListItemText
                        primary={vehiculo.placa}
                        secondary={`${vehiculo.marca} ${vehiculo.modelo} - ${vehiculo.sector_detalle?.nombre || 'Sin sector'}`}
                      />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant="contained"
                onClick={handleAsignar}
                disabled={vehiculosSeleccionados.length === 0 || saving}
                sx={{ minWidth: 100 }}
              >
                {saving ? <CircularProgress size={20} /> : 'Asignar'}
              </Button>
            </Box>
          )}
        </Box>

        {sector.fecha_creacion && (
          <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary">
              Fecha de creación: {new Date(sector.fecha_creacion).toLocaleDateString('es-ES', {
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
          Editar Sector
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SectorDetalle;
