import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  CircularProgress,
  Alert,
  Chip,
  Tooltip,
  Divider,
  Typography,
} from '@mui/material';
import { Add, Edit, Delete, Save, Cancel, Block, CheckCircle } from '@mui/icons-material';
import { getNivelesRiesgo, createNivelRiesgo, updateNivelRiesgo, deleteNivelRiesgo } from '../../../api/inspections';

const NivelesRiesgoTab = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [itemActual, setItemActual] = useState(null);
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    bloquea_operacion: false,
    activo: true,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getNivelesRiesgo();
      setItems(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleNuevo = () => {
    setItemActual(null);
    setFormData({ codigo: '', nombre: '', descripcion: '', bloquea_operacion: false, activo: true });
    setFormOpen(true);
  };

  const handleEditar = (item) => {
    setItemActual(item);
    setFormData({
      codigo: item.codigo || '',
      nombre: item.nombre || '',
      descripcion: item.descripcion || '',
      bloquea_operacion: item.bloquea_operacion ?? false,
      activo: item.activo ?? true,
    });
    setFormOpen(true);
  };

  const handleEliminar = async (item) => {
    if (window.confirm(`¿Desactivar "${item.nombre}"?`)) {
      try {
        await deleteNivelRiesgo(item.id);
        fetchData();
      } catch (err) {
        setError('Error al eliminar');
      }
    }
  };

  const handleSubmit = async () => {
    if (!formData.codigo || !formData.nombre) {
      setError('Código y nombre son obligatorios');
      return;
    }
    try {
      if (itemActual) {
        await updateNivelRiesgo(itemActual.id, formData);
      } else {
        await createNivelRiesgo(formData);
      }
      setFormOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al guardar');
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Chip label={`${items.length} nivel(es)`} color="primary" variant="outlined" />
        <Button variant="contained" startIcon={<Add />} onClick={handleNuevo}>
          Nuevo Nivel
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Código</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Descripción</TableCell>
                <TableCell align="center">Bloquea Operación</TableCell>
                <TableCell align="center">Activo</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    <Chip 
                      size="small" 
                      label={item.codigo} 
                      color={item.codigo === 'ALTO' ? 'error' : 'success'} 
                      variant="outlined" 
                    />
                  </TableCell>
                  <TableCell>{item.nombre}</TableCell>
                  <TableCell>{item.descripcion || '-'}</TableCell>
                  <TableCell align="center">
                    {item.bloquea_operacion ? (
                      <Chip size="small" icon={<Block />} label="Sí" color="error" />
                    ) : (
                      <Chip size="small" icon={<CheckCircle />} label="No" color="success" variant="outlined" />
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      size="small"
                      label={item.activo ? 'Sí' : 'No'}
                      color={item.activo ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Editar">
                      <IconButton size="small" onClick={() => handleEditar(item)}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Desactivar">
                      <IconButton size="small" color="error" onClick={() => handleEliminar(item)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Dialog de formulario */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{itemActual ? 'Editar Nivel de Riesgo' : 'Nuevo Nivel de Riesgo'}</DialogTitle>
        <Divider />
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Código"
              value={formData.codigo}
              onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
              required
              placeholder="Ej: ALTO"
              helperText="Identificador único (ALTO, BAJO, MEDIO)"
            />
            <TextField
              label="Nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
              placeholder="Ej: Riesgo Alto"
            />
            <TextField
              label="Descripción"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              multiline
              rows={2}
            />
            <Box sx={{ bgcolor: 'warning.lighter', p: 2, borderRadius: 1 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.bloquea_operacion}
                    onChange={(e) => setFormData({ ...formData, bloquea_operacion: e.target.checked })}
                    color="error"
                  />
                }
                label={<Typography fontWeight={500}>Bloquea Operación</Typography>}
              />
              <Typography variant="caption" color="text.secondary" display="block">
                Si está activo, una falla en este nivel impide aprobar la inspección
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.activo}
                  onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                />
              }
              label="Activo"
            />
          </Box>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setFormOpen(false)} startIcon={<Cancel />}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmit} startIcon={<Save />}>
            {itemActual ? 'Guardar' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NivelesRiesgoTab;









