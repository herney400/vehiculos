import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import { createSector, updateSector } from '../../../api/fleet';

const SectorForm = ({ open, onClose, sector, modoEdicion }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    codigo: '',
    descripcion: '',
    activo: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  // Cargar datos del sector si es edición
  useEffect(() => {
    if (modoEdicion && sector) {
      setFormData({
        nombre: sector.nombre || '',
        codigo: sector.codigo || '',
        descripcion: sector.descripcion || '',
        activo: sector.activo !== undefined ? sector.activo : true,
      });
    } else {
      setFormData({
        nombre: '',
        codigo: '',
        descripcion: '',
        activo: true,
      });
    }
    setError(null);
    setErrors({});
  }, [sector, modoEdicion, open]);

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

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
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
        codigo: formData.codigo || null,
        descripcion: formData.descripcion || null,
        activo: formData.activo,
      };

      if (!modoEdicion) {
        await createSector(dataToSend);
      } else {
        await updateSector(sector.id, dataToSend);
      }

      onClose(true);
    } catch (err) {
      console.error('Error al guardar sector:', err);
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
        setError('Error al guardar el sector. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <DialogTitle>
        {modoEdicion ? 'Editar Sector' : 'Nuevo Sector'}
      </DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {/* Nombre */}
          <TextField
            fullWidth
            label="Nombre"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            error={!!errors.nombre}
            helperText={errors.nombre}
            required
            placeholder="Ej: Zona Norte"
          />

          {/* Código */}
          <TextField
            fullWidth
            label="Código"
            name="codigo"
            value={formData.codigo}
            onChange={handleChange}
            error={!!errors.codigo}
            helperText={errors.codigo || 'Código corto para identificar el sector (opcional)'}
            placeholder="Ej: ZN01"
            inputProps={{ style: { textTransform: 'uppercase' } }}
          />

          {/* Descripción */}
          <TextField
            fullWidth
            label="Descripción"
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            error={!!errors.descripcion}
            helperText={errors.descripcion}
            multiline
            rows={3}
            placeholder="Descripción del sector..."
          />

          {/* Estado Activo */}
          <FormControlLabel
            control={
              <Switch
                checked={formData.activo}
                onChange={handleChange}
                name="activo"
                color="primary"
              />
            }
            label={formData.activo ? 'Sector Activo' : 'Sector Inactivo'}
          />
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
            'Crear Sector'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SectorForm;









