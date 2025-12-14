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
} from '@mui/material';
import { createPropietario, updatePropietario } from '../../../api/fleet';

const PropietarioForm = ({ open, onClose, propietario, modoEdicion }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    documento: '',
    tipo: 'PERSONA',
    telefono: '',
    email: '',
    direccion: '',
    activo: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (modoEdicion && propietario) {
      setFormData({
        nombre: propietario.nombre || '',
        documento: propietario.documento || '',
        tipo: propietario.tipo || 'PERSONA',
        telefono: propietario.telefono || '',
        email: propietario.email || '',
        direccion: propietario.direccion || '',
        activo: propietario.activo !== undefined ? propietario.activo : true,
      });
    } else {
      setFormData({
        nombre: '',
        documento: '',
        tipo: 'PERSONA',
        telefono: '',
        email: '',
        direccion: '',
        activo: true,
      });
    }
    setError(null);
    setErrors({});
  }, [propietario, modoEdicion, open]);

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
    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es requerido';
    if (!formData.documento.trim()) newErrors.documento = 'El documento es requerido';
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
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
        nombre: formData.nombre,
        documento: formData.documento,
        tipo: formData.tipo,
        telefono: formData.telefono || null,
        email: formData.email || null,
        direccion: formData.direccion || null,
        activo: formData.activo,
      };

      if (!modoEdicion) {
        await createPropietario(dataToSend);
      } else {
        await updatePropietario(propietario.id, dataToSend);
      }

      onClose(true);
    } catch (err) {
      console.error('Error al guardar propietario:', err);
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
        setError('Error al guardar. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <DialogTitle>
        {modoEdicion ? 'Editar Propietario' : 'Nuevo Propietario'}
      </DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {/* Tipo */}
          <FormControl fullWidth>
            <InputLabel>Tipo</InputLabel>
            <Select
              name="tipo"
              value={formData.tipo}
              label="Tipo"
              onChange={handleChange}
            >
              <MenuItem value="PERSONA">Persona Natural</MenuItem>
              <MenuItem value="EMPRESA">Empresa</MenuItem>
            </Select>
          </FormControl>

          {/* Nombre y Documento */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label={formData.tipo === 'EMPRESA' ? 'Razón Social' : 'Nombre Completo'}
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              error={!!errors.nombre}
              helperText={errors.nombre}
              required
            />
            <TextField
              fullWidth
              label={formData.tipo === 'EMPRESA' ? 'NIT' : 'Cédula'}
              name="documento"
              value={formData.documento}
              onChange={handleChange}
              error={!!errors.documento}
              helperText={errors.documento}
              required
              disabled={modoEdicion}
            />
          </Box>

          {/* Teléfono y Email */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Teléfono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              error={!!errors.telefono}
              helperText={errors.telefono}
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
            />
          </Box>

          {/* Dirección */}
          <TextField
            fullWidth
            label="Dirección"
            name="direccion"
            value={formData.direccion}
            onChange={handleChange}
            error={!!errors.direccion}
            helperText={errors.direccion}
            multiline
            rows={2}
          />

          {/* Activo */}
          <FormControlLabel
            control={
              <Switch
                checked={formData.activo}
                onChange={handleChange}
                name="activo"
                color="primary"
              />
            }
            label={formData.activo ? 'Propietario Activo' : 'Propietario Inactivo'}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={() => onClose(false)} disabled={loading}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading}>
          {loading ? <CircularProgress size={24} /> : modoEdicion ? 'Guardar Cambios' : 'Crear Propietario'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PropietarioForm;









