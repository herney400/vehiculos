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
} from '@mui/material';
import { Add, Edit, Delete, Save, Cancel } from '@mui/icons-material';
import { getGruposTipo, createGrupoTipo, updateGrupoTipo, deleteGrupoTipo } from '../../../api/inspections';

const GruposTipoTab = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [itemActual, setItemActual] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    orden: 0,
    activo: true,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getGruposTipo();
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
    setFormData({ nombre: '', descripcion: '', orden: 0, activo: true });
    setFormOpen(true);
  };

  const handleEditar = (item) => {
    setItemActual(item);
    setFormData({
      nombre: item.nombre || '',
      descripcion: item.descripcion || '',
      orden: item.orden || 0,
      activo: item.activo ?? true,
    });
    setFormOpen(true);
  };

  const handleEliminar = async (item) => {
    if (window.confirm(`¿Desactivar "${item.nombre}"?`)) {
      try {
        await deleteGrupoTipo(item.id);
        fetchData();
      } catch (err) {
        setError('Error al eliminar');
      }
    }
  };

  const handleSubmit = async () => {
    if (!formData.nombre) {
      setError('El nombre es obligatorio');
      return;
    }
    try {
      if (itemActual) {
        await updateGrupoTipo(itemActual.id, formData);
      } else {
        await createGrupoTipo(formData);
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
        <Chip label={`${items.length} grupo(s)`} color="primary" variant="outlined" />
        <Button variant="contained" startIcon={<Add />} onClick={handleNuevo}>
          Nuevo Grupo
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Descripción</TableCell>
                <TableCell align="center">Orden</TableCell>
                <TableCell align="center">Activo</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                    No hay grupos creados
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Chip size="small" label={item.nombre} color="primary" />
                    </TableCell>
                    <TableCell>{item.descripcion || '-'}</TableCell>
                    <TableCell align="center">{item.orden}</TableCell>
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
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Dialog de formulario */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{itemActual ? 'Editar Grupo' : 'Nuevo Grupo'}</DialogTitle>
        <Divider />
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
              placeholder="Ej: Sistema de Frenos"
            />
            <TextField
              label="Descripción"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              multiline
              rows={2}
              placeholder="Descripción opcional del grupo"
            />
            <TextField
              label="Orden"
              type="number"
              value={formData.orden}
              onChange={(e) => setFormData({ ...formData, orden: parseInt(e.target.value) || 0 })}
              inputProps={{ min: 0 }}
              helperText="Orden de aparición (menor = primero)"
            />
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

export default GruposTipoTab;









