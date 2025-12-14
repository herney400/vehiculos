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
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Typography,
  Box,
  FormHelperText,
  Divider,
  Chip,
  Autocomplete,
  Checkbox,
} from '@mui/material';
import { Visibility, VisibilityOff, DirectionsCar, CheckBoxOutlineBlank, CheckBox } from '@mui/icons-material';
import { createUser, updateUser } from '../../../api/users';
import { getVehiculos, getAsignacionesPorConductor, createAsignacion, desactivarAsignacion } from '../../../api/fleet';

const icon = <CheckBoxOutlineBlank fontSize="small" />;
const checkedIcon = <CheckBox fontSize="small" />;

const UsuarioForm = ({ open, onClose, usuario, modoEdicion, roles }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    password2: '',
    rol: '',
    telefono: '',
    documento_identidad: '',
    activo: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  
  // Estados para asignaciones (solo en modo edición para conductores)
  const [vehiculosDisponibles, setVehiculosDisponibles] = useState([]);
  const [vehiculosSeleccionados, setVehiculosSeleccionados] = useState([]);
  const [asignacionesOriginales, setAsignacionesOriginales] = useState([]);
  const [loadingAsignaciones, setLoadingAsignaciones] = useState(false);

  // Verificar si es conductor
  const esConductor = () => {
    const rolId = formData.rol;
    const rolConductor = roles.find(r => r.codigo === 'CONDUCTOR');
    return rolId === rolConductor?.id;
  };

  // Cargar datos del usuario si es edición
  useEffect(() => {
    if (modoEdicion && usuario) {
      setFormData({
        username: usuario.username || '',
        email: usuario.email || '',
        first_name: usuario.first_name || '',
        last_name: usuario.last_name || '',
        password: '',
        password2: '',
        rol: usuario.rol_detalle?.id || usuario.rol || '',
        telefono: usuario.telefono || '',
        documento_identidad: usuario.documento_identidad || '',
        activo: usuario.activo !== undefined ? usuario.activo : true,
      });
      
      // Si es conductor, cargar vehículos y asignaciones
      const esCondcutorActual = usuario.rol_detalle?.codigo === 'CONDUCTOR' || usuario.rol?.codigo === 'CONDUCTOR';
      if (esCondcutorActual) {
        fetchVehiculosYAsignaciones();
      }
    } else {
      // Reset form para nuevo usuario
      setFormData({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        password: '',
        password2: '',
        rol: '',
        telefono: '',
        documento_identidad: '',
        activo: true,
      });
      setVehiculosSeleccionados([]);
      setAsignacionesOriginales([]);
    }
    setError(null);
    setErrors({});
  }, [usuario, modoEdicion, open]);

  const fetchVehiculosYAsignaciones = async () => {
    setLoadingAsignaciones(true);
    try {
      const [vehiculosData, asignacionesData] = await Promise.all([
        getVehiculos({ activo: true }),
        getAsignacionesPorConductor(usuario.id)
      ]);
      
      const vehiculos = Array.isArray(vehiculosData) ? vehiculosData : vehiculosData.results || [];
      const asignaciones = Array.isArray(asignacionesData) ? asignacionesData : asignacionesData.results || [];
      
      setVehiculosDisponibles(vehiculos);
      setAsignacionesOriginales(asignaciones);
      
      // Seleccionar los vehículos ya asignados
      const vehiculosAsignados = asignaciones.map(a => {
        const vehiculo = vehiculos.find(v => v.id === a.vehiculo || v.id === a.vehiculo_detalle?.id);
        return vehiculo;
      }).filter(Boolean);
      
      setVehiculosSeleccionados(vehiculosAsignados);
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
    // Limpiar error del campo
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'El usuario es requerido';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'El nombre es requerido';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'El apellido es requerido';
    }
    if (!formData.rol) {
      newErrors.rol = 'El rol es requerido';
    }
    if (!formData.telefono.trim()) {
      newErrors.telefono = 'El teléfono es requerido';
    }
    if (!formData.documento_identidad.trim()) {
      newErrors.documento_identidad = 'El documento es requerido';
    }

    // Validar contraseña solo en creación
    if (!modoEdicion) {
      if (!formData.password) {
        newErrors.password = 'La contraseña es requerida';
      } else if (formData.password.length < 8) {
        newErrors.password = 'La contraseña debe tener al menos 8 caracteres';
      }
      if (formData.password !== formData.password2) {
        newErrors.password2 = 'Las contraseñas no coinciden';
      }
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
        username: formData.username,
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        rol: formData.rol,
        telefono: formData.telefono,
        documento_identidad: formData.documento_identidad,
        activo: formData.activo,
      };

      if (!modoEdicion) {
        // Crear usuario
        dataToSend.password = formData.password;
        dataToSend.password2 = formData.password2;
        await createUser(dataToSend);
      } else {
        // Actualizar usuario
        await updateUser(usuario.id, dataToSend);
        
        // Procesar cambios en asignaciones (solo si es conductor)
        const esCondcutorActual = usuario.rol_detalle?.codigo === 'CONDUCTOR' || usuario.rol?.codigo === 'CONDUCTOR';
        if (esCondcutorActual) {
          await procesarAsignaciones();
        }
      }

      onClose(true); // true indica que se actualizó
    } catch (err) {
      console.error('Error al guardar usuario:', err);
      const errorData = err.response?.data;
      if (errorData) {
        // Mapear errores del backend a los campos
        const backendErrors = {};
        Object.keys(errorData).forEach((key) => {
          backendErrors[key] = Array.isArray(errorData[key])
            ? errorData[key].join(', ')
            : errorData[key];
        });
        setErrors(backendErrors);
        setError('Por favor, corrige los errores marcados');
      } else {
        setError('Error al guardar el usuario. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const procesarAsignaciones = async () => {
    // IDs de vehículos originalmente asignados
    const idsOriginales = asignacionesOriginales.map(a => a.vehiculo_detalle?.id || a.vehiculo);
    // IDs de vehículos seleccionados ahora
    const idsSeleccionados = vehiculosSeleccionados.map(v => v.id);
    
    // Vehículos a agregar (están seleccionados pero no en originales)
    const idsAAgregar = idsSeleccionados.filter(id => !idsOriginales.includes(id));
    // Asignaciones a eliminar (están en originales pero no seleccionados)
    const asignacionesAEliminar = asignacionesOriginales.filter(
      a => !idsSeleccionados.includes(a.vehiculo_detalle?.id || a.vehiculo)
    );
    
    // Crear nuevas asignaciones
    for (const vehiculoId of idsAAgregar) {
      try {
        await createAsignacion({
          conductor: usuario.id,
          vehiculo: vehiculoId,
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

  // Determinar si mostrar sección de vehículos
  const mostrarSeccionVehiculos = modoEdicion && (
    usuario?.rol_detalle?.codigo === 'CONDUCTOR' || usuario?.rol?.codigo === 'CONDUCTOR'
  );

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <DialogTitle>
        {modoEdicion ? 'Editar Usuario' : 'Nuevo Usuario'}
      </DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {/* Fila 1: Usuario y Email */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Usuario"
              name="username"
              value={formData.username}
              onChange={handleChange}
              error={!!errors.username}
              helperText={errors.username}
              disabled={modoEdicion}
              required
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
              required
            />
          </Box>

          {/* Fila 2: Nombre y Apellido */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Nombre"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              error={!!errors.first_name}
              helperText={errors.first_name}
              required
            />
            <TextField
              fullWidth
              label="Apellido"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              error={!!errors.last_name}
              helperText={errors.last_name}
              required
            />
          </Box>

          {/* Fila 3: Teléfono y Documento */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Teléfono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              error={!!errors.telefono}
              helperText={errors.telefono}
              placeholder="Ej: +57 300 123 4567"
              required
            />
            <TextField
              fullWidth
              label="Documento de Identidad"
              name="documento_identidad"
              value={formData.documento_identidad}
              onChange={handleChange}
              error={!!errors.documento_identidad}
              helperText={errors.documento_identidad}
              placeholder="Ej: 12345678"
              required
            />
          </Box>

          {/* Fila 4: Rol y Estado */}
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <FormControl fullWidth error={!!errors.rol} required>
              <InputLabel>Rol</InputLabel>
              <Select
                name="rol"
                value={formData.rol}
                label="Rol"
                onChange={handleChange}
              >
                {roles.map((rol) => (
                  <MenuItem key={rol.id} value={rol.id}>
                    {rol.nombre}
                  </MenuItem>
                ))}
              </Select>
              {errors.rol && (
                <FormHelperText>{errors.rol}</FormHelperText>
              )}
            </FormControl>
            <Box sx={{ minWidth: 200, pt: 1 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.activo}
                    onChange={handleChange}
                    name="activo"
                    color="primary"
                  />
                }
                label={formData.activo ? 'Usuario Activo' : 'Usuario Inactivo'}
              />
            </Box>
          </Box>

          {/* Fila 5: Contraseñas - Solo en creación */}
          {!modoEdicion && (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Contraseña"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                error={!!errors.password}
                helperText={errors.password || 'Mínimo 8 caracteres'}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                fullWidth
                label="Confirmar Contraseña"
                name="password2"
                type={showPassword ? 'text' : 'password'}
                value={formData.password2}
                onChange={handleChange}
                error={!!errors.password2}
                helperText={errors.password2}
                required
              />
            </Box>
          )}

          {/* Sección de Asignación de Vehículos (solo para conductores en modo edición) */}
          {mostrarSeccionVehiculos && (
            <>
              <Divider sx={{ my: 1 }} />
              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <DirectionsCar fontSize="small" />
                  Vehículos Asignados
                </Typography>
                
                {loadingAsignaciones ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : (
                  <Autocomplete
                    multiple
                    options={vehiculosDisponibles}
                    value={vehiculosSeleccionados}
                    onChange={(event, newValue) => {
                      setVehiculosSeleccionados(newValue);
                    }}
                    disableCloseOnSelect
                    getOptionLabel={(option) => `${option.placa} - ${option.marca} ${option.modelo}`}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    renderOption={(props, option, { selected }) => (
                      <li {...props}>
                        <Checkbox
                          icon={icon}
                          checkedIcon={checkedIcon}
                          style={{ marginRight: 8 }}
                          checked={selected}
                        />
                        {option.placa} - {option.marca} {option.modelo}
                      </li>
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          {...getTagProps({ index })}
                          key={option.id}
                          label={option.placa}
                          size="small"
                          color="primary"
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder={vehiculosSeleccionados.length === 0 ? "Seleccionar vehículos..." : ""}
                        size="small"
                      />
                    )}
                    noOptionsText="No hay vehículos disponibles"
                  />
                )}
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Selecciona los vehículos que este conductor puede inspeccionar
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
            'Crear Usuario'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UsuarioForm;
