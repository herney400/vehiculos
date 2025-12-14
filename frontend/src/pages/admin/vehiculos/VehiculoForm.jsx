import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
  Alert,
  CircularProgress,
  FormHelperText,
  Typography,
  Divider,
  Chip,
  Autocomplete,
  Checkbox,
} from '@mui/material';
import { CheckBoxOutlineBlank, CheckBox, DirectionsCar, Person } from '@mui/icons-material';
import { createVehiculo, updateVehiculo, getAsignacionesPorVehiculo, createAsignacion, desactivarAsignacion } from '../../../api/fleet';
import { getConductoresActivos } from '../../../api/users';

const icon = <CheckBoxOutlineBlank fontSize="small" />;
const checkedIcon = <CheckBox fontSize="small" />;

const VehiculoForm = ({ open, onClose, vehiculo, modoEdicion, sectores, propietarios, sectorPreseleccionado }) => {
  const currentYear = new Date().getFullYear();
  
  const [formData, setFormData] = useState({
    placa: '',
    marca: '',
    modelo: '',
    año: currentYear,
    color: '',
    numero_interno: '',
    sector: sectorPreseleccionado || '',
    propietario: '',
    estado_operativo: 'OPERATIVO',
    kilometraje: '',
    observaciones: '',
    activo: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  
  // Estados para asignaciones (solo en modo edición)
  const [conductoresDisponibles, setConductoresDisponibles] = useState([]);
  const [conductoresSeleccionados, setConductoresSeleccionados] = useState([]);
  const [asignacionesOriginales, setAsignacionesOriginales] = useState([]);
  const [loadingAsignaciones, setLoadingAsignaciones] = useState(false);

  // Cargar datos del vehículo si es edición
  useEffect(() => {
    if (modoEdicion && vehiculo) {
      setFormData({
        placa: vehiculo.placa || '',
        marca: vehiculo.marca || '',
        modelo: vehiculo.modelo || '',
        año: vehiculo.año || currentYear,
        color: vehiculo.color || '',
        numero_interno: vehiculo.numero_interno || '',
        sector: vehiculo.sector_detalle?.id || vehiculo.sector || '',
        propietario: vehiculo.propietario_detalle?.id || vehiculo.propietario || '',
        estado_operativo: vehiculo.estado_operativo || 'OPERATIVO',
        kilometraje: vehiculo.kilometraje || '',
        observaciones: vehiculo.observaciones || '',
        activo: vehiculo.activo !== undefined ? vehiculo.activo : true,
      });
      // Cargar conductores y asignaciones
      fetchConductoresYAsignaciones();
    } else {
      // Reset form para nuevo vehículo (con sector pre-seleccionado si existe)
      setFormData({
        placa: '',
        marca: '',
        modelo: '',
        año: currentYear,
        color: '',
        numero_interno: '',
        sector: sectorPreseleccionado || '',
        propietario: '',
        estado_operativo: 'OPERATIVO',
        kilometraje: '',
        observaciones: '',
        activo: true,
      });
      setConductoresSeleccionados([]);
      setAsignacionesOriginales([]);
    }
    setError(null);
    setErrors({});
  }, [vehiculo, modoEdicion, open, sectorPreseleccionado]);

  const fetchConductoresYAsignaciones = async () => {
    setLoadingAsignaciones(true);
    try {
      const [conductoresData, asignacionesData] = await Promise.all([
        getConductoresActivos(),
        getAsignacionesPorVehiculo(vehiculo.id)
      ]);
      
      const conductores = Array.isArray(conductoresData) ? conductoresData : conductoresData.results || [];
      const asignaciones = Array.isArray(asignacionesData) ? asignacionesData : asignacionesData.results || [];
      
      setConductoresDisponibles(conductores);
      setAsignacionesOriginales(asignaciones);
      
      // Seleccionar los conductores ya asignados
      const conductoresAsignados = asignaciones.map(a => {
        const conductor = conductores.find(c => c.id === a.conductor || c.id === a.conductor_detalle?.id);
        return conductor;
      }).filter(Boolean);
      
      setConductoresSeleccionados(conductoresAsignados);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoadingAsignaciones(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.placa.trim()) {
      newErrors.placa = 'La placa es requerida';
    }
    if (!formData.marca.trim()) {
      newErrors.marca = 'La marca es requerida';
    }
    if (!formData.modelo.trim()) {
      newErrors.modelo = 'El modelo es requerido';
    }
    if (!formData.año) {
      newErrors.año = 'El año es requerido';
    } else if (formData.año < 1900 || formData.año > currentYear + 1) {
      newErrors.año = `El año debe estar entre 1900 y ${currentYear + 1}`;
    }
    if (!formData.sector) {
      newErrors.sector = 'El sector es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError(null);

      const dataToSend = {
        placa: formData.placa.toUpperCase(),
        marca: formData.marca,
        modelo: formData.modelo,
        año: parseInt(formData.año),
        color: formData.color || null,
        numero_interno: formData.numero_interno || null,
        sector: formData.sector,
        propietario: formData.propietario || null,
        estado_operativo: formData.estado_operativo,
        kilometraje: formData.kilometraje ? parseInt(formData.kilometraje) : null,
        observaciones: formData.observaciones || null,
        activo: formData.activo,
      };

      if (!modoEdicion) {
        await createVehiculo(dataToSend);
      } else {
        await updateVehiculo(vehiculo.id, dataToSend);
        
        // Procesar cambios en asignaciones
        await procesarAsignaciones();
      }

      onClose(true);
    } catch (err) {
      console.error('Error al guardar vehículo:', err);
      const errorData = err.response?.data;
      if (errorData) {
        const backendErrors = {};
        Object.keys(errorData).forEach((key) => {
          backendErrors[key] = Array.isArray(errorData[key])
            ? errorData[key].join(', ')
            : errorData[key];
        });
        setErrors(backendErrors);
        setError('Por favor, corrige los errores marcados');
      } else {
        setError('Error al guardar el vehículo. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const procesarAsignaciones = async () => {
    // IDs de conductores originalmente asignados
    const idsOriginales = asignacionesOriginales.map(a => a.conductor_detalle?.id || a.conductor);
    // IDs de conductores seleccionados ahora
    const idsSeleccionados = conductoresSeleccionados.map(c => c.id);
    
    // Conductores a agregar (están seleccionados pero no en originales)
    const idsAAgregar = idsSeleccionados.filter(id => !idsOriginales.includes(id));
    // Asignaciones a eliminar (están en originales pero no seleccionados)
    const asignacionesAEliminar = asignacionesOriginales.filter(
      a => !idsSeleccionados.includes(a.conductor_detalle?.id || a.conductor)
    );
    
    // Crear nuevas asignaciones
    for (const conductorId of idsAAgregar) {
      try {
        await createAsignacion({
          conductor: conductorId,
          vehiculo: vehiculo.id,
          activo: true
        });
      } catch (err) {
        console.error('Error creando asignación:', err);
      }
    }
    
    // Desactivar asignaciones eliminadas
    for (const asignacion of asignacionesAEliminar) {
      try {
        await desactivarAsignacion(asignacion.id);
      } catch (err) {
        console.error('Error eliminando asignación:', err);
      }
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <DialogTitle>
        {modoEdicion ? 'Editar Vehículo' : 'Nuevo Vehículo'}
      </DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {/* Fila 1: Placa y Número Interno */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Placa"
              name="placa"
              value={formData.placa}
              onChange={handleChange}
              error={!!errors.placa}
              helperText={errors.placa}
              required
              inputProps={{ style: { textTransform: 'uppercase' } }}
            />
            <TextField
              fullWidth
              label="Número Interno"
              name="numero_interno"
              value={formData.numero_interno}
              onChange={handleChange}
              error={!!errors.numero_interno}
              helperText={errors.numero_interno}
              placeholder="Ej: 001"
            />
          </Box>

          {/* Fila 2: Marca y Modelo */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Marca"
              name="marca"
              value={formData.marca}
              onChange={handleChange}
              error={!!errors.marca}
              helperText={errors.marca}
              required
              placeholder="Ej: Toyota"
            />
            <TextField
              fullWidth
              label="Modelo"
              name="modelo"
              value={formData.modelo}
              onChange={handleChange}
              error={!!errors.modelo}
              helperText={errors.modelo}
              required
              placeholder="Ej: Hilux"
            />
          </Box>

          {/* Fila 3: Año y Color */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Año"
              name="año"
              type="number"
              value={formData.año}
              onChange={handleChange}
              error={!!errors.año}
              helperText={errors.año}
              required
              inputProps={{ min: 1900, max: currentYear + 1 }}
            />
            <TextField
              fullWidth
              label="Color"
              name="color"
              value={formData.color}
              onChange={handleChange}
              error={!!errors.color}
              helperText={errors.color}
              placeholder="Ej: Blanco"
            />
          </Box>

          {/* Fila 4: Propietario */}
          <FormControl fullWidth>
            <InputLabel>Propietario</InputLabel>
            <Select
              name="propietario"
              value={formData.propietario}
              label="Propietario"
              onChange={handleChange}
            >
              <MenuItem value="">
                <em>Sin propietario</em>
              </MenuItem>
              {propietarios?.map((prop) => (
                <MenuItem key={prop.id} value={prop.id}>
                  {prop.nombre} ({prop.documento})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Fila 5: Sector y Estado */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl fullWidth error={!!errors.sector} required>
              <InputLabel>Sector</InputLabel>
              <Select
                name="sector"
                value={formData.sector}
                label="Sector"
                onChange={handleChange}
              >
                {sectores?.map((sector) => (
                  <MenuItem key={sector.id} value={sector.id}>
                    {sector.nombre}
                  </MenuItem>
                ))}
              </Select>
              {errors.sector && (
                <FormHelperText>{errors.sector}</FormHelperText>
              )}
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Estado Operativo</InputLabel>
              <Select
                name="estado_operativo"
                value={formData.estado_operativo}
                label="Estado Operativo"
                onChange={handleChange}
              >
                <MenuItem value="OPERATIVO">Operativo</MenuItem>
                <MenuItem value="NO_OPERATIVO">No Operativo</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Fila 6: Kilometraje y Activo */}
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <TextField
              fullWidth
              label="Kilometraje"
              name="kilometraje"
              type="number"
              value={formData.kilometraje}
              onChange={handleChange}
              error={!!errors.kilometraje}
              helperText={errors.kilometraje}
              placeholder="Ej: 50000"
              inputProps={{ min: 0 }}
            />
            <Box sx={{ minWidth: 150, pt: 1 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.activo}
                    onChange={handleChange}
                    name="activo"
                    color="primary"
                  />
                }
                label={formData.activo ? 'Activo' : 'Inactivo'}
              />
            </Box>
          </Box>

          {/* Fila 7: Observaciones */}
          <TextField
            fullWidth
            label="Observaciones"
            name="observaciones"
            value={formData.observaciones}
            onChange={handleChange}
            error={!!errors.observaciones}
            helperText={errors.observaciones}
            multiline
            rows={2}
            placeholder="Observaciones generales del vehículo..."
          />

          {/* Sección de Asignación de Conductores (solo en modo edición) */}
          {modoEdicion && (
            <>
              <Divider sx={{ my: 1 }} />
              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Person fontSize="small" />
                  Conductores Asignados
                </Typography>
                
                {loadingAsignaciones ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : (
                  <Autocomplete
                    multiple
                    options={conductoresDisponibles}
                    value={conductoresSeleccionados}
                    onChange={(event, newValue) => {
                      setConductoresSeleccionados(newValue);
                    }}
                    disableCloseOnSelect
                    getOptionLabel={(option) => `${option.first_name} ${option.last_name} (@${option.username})`}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    renderOption={(props, option, { selected }) => (
                      <li {...props}>
                        <Checkbox
                          icon={icon}
                          checkedIcon={checkedIcon}
                          style={{ marginRight: 8 }}
                          checked={selected}
                        />
                        {option.first_name} {option.last_name} (@{option.username})
                      </li>
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          {...getTagProps({ index })}
                          key={option.id}
                          label={`${option.first_name} ${option.last_name}`}
                          size="small"
                          color="secondary"
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder={conductoresSeleccionados.length === 0 ? "Seleccionar conductores..." : ""}
                        size="small"
                      />
                    )}
                    noOptionsText="No hay conductores disponibles"
                  />
                )}
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Selecciona los conductores autorizados para este vehículo
                </Typography>
              </Box>
            </>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={() => onClose(false)} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <CircularProgress size={24} />
          ) : modoEdicion ? (
            'Guardar Cambios'
          ) : (
            'Crear Vehículo'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VehiculoForm;
