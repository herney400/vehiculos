import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Visibility,
  Refresh,
  Business,
  Person,
} from '@mui/icons-material';
import { getPropietarios } from '../../../api/fleet';
import PropietarioForm from './PropietarioForm';
import PropietarioDetalle from './PropietarioDetalle';

const PropietariosPage = () => {
  const [propietarios, setPropietarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('');

  // Estados para paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Estados para modales
  const [formOpen, setFormOpen] = useState(false);
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [propietarioSeleccionado, setPropietarioSeleccionado] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPropietarios();
      setPropietarios(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError('Error al cargar los propietarios');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtrar propietarios
  const propietariosFiltrados = propietarios.filter((prop) => {
    const matchBusqueda = busqueda === '' ||
      prop.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      prop.documento?.toLowerCase().includes(busqueda.toLowerCase()) ||
      prop.email?.toLowerCase().includes(busqueda.toLowerCase()) ||
      prop.telefono?.includes(busqueda);

    const matchTipo = filtroTipo === '' || prop.tipo === filtroTipo;

    const matchActivo = filtroActivo === '' ||
      (filtroActivo === 'activo' && prop.activo) ||
      (filtroActivo === 'inactivo' && !prop.activo);

    return matchBusqueda && matchTipo && matchActivo;
  });

  // Handlers
  const handleNuevo = () => {
    setPropietarioSeleccionado(null);
    setModoEdicion(false);
    setFormOpen(true);
  };

  const handleEditar = (prop) => {
    setPropietarioSeleccionado(prop);
    setModoEdicion(true);
    setFormOpen(true);
  };

  const handleVerDetalle = (prop) => {
    setPropietarioSeleccionado(prop);
    setDetalleOpen(true);
  };

  const handleFormClose = (actualizado = false) => {
    setFormOpen(false);
    setPropietarioSeleccionado(null);
    if (actualizado) fetchData();
  };

  const handleDetalleClose = () => {
    setDetalleOpen(false);
    setPropietarioSeleccionado(null);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Business color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h5" fontWeight={600}>
            Gestión de Propietarios
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleNuevo}>
          Nuevo Propietario
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} action={
          <Button color="inherit" size="small" onClick={fetchData}>Reintentar</Button>
        }>
          {error}
        </Alert>
      )}

      {/* Filtros */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              size="small"
              placeholder="Buscar por nombre, documento, email, teléfono..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              sx={{ minWidth: 300 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Tipo</InputLabel>
              <Select
                value={filtroTipo}
                label="Tipo"
                onChange={(e) => setFiltroTipo(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="PERSONA">Persona Natural</MenuItem>
                <MenuItem value="EMPRESA">Empresa</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Estado</InputLabel>
              <Select
                value={filtroActivo}
                label="Estado"
                onChange={(e) => setFiltroActivo(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="activo">Activos</MenuItem>
                <MenuItem value="inactivo">Inactivos</MenuItem>
              </Select>
            </FormControl>
            <Tooltip title="Actualizar">
              <IconButton onClick={fetchData}>
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>

      {/* Tabla */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Documento</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Teléfono</TableCell>
                <TableCell>Email</TableCell>
                <TableCell align="center">Vehículos</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {propietariosFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No se encontraron propietarios
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                propietariosFiltrados
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((prop) => (
                    <TableRow key={prop.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {prop.tipo === 'EMPRESA' ? (
                            <Business fontSize="small" color="primary" />
                          ) : (
                            <Person fontSize="small" color="secondary" />
                          )}
                          <Typography variant="body2" fontWeight={500}>
                            {prop.nombre}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{prop.documento}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={prop.tipo === 'EMPRESA' ? 'Empresa' : 'Persona'}
                          color={prop.tipo === 'EMPRESA' ? 'primary' : 'secondary'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{prop.telefono || '-'}</TableCell>
                      <TableCell>{prop.email || '-'}</TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={prop.cantidad_vehiculos || 0}
                          color={prop.cantidad_vehiculos > 0 ? 'primary' : 'default'}
                          variant={prop.cantidad_vehiculos > 0 ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={prop.activo ? 'Activo' : 'Inactivo'}
                          color={prop.activo ? 'success' : 'default'}
                          variant={prop.activo ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Ver detalle">
                          <IconButton size="small" onClick={() => handleVerDetalle(prop)}>
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => handleEditar(prop)}>
                            <Edit />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={propietariosFiltrados.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Filas por página:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
        />
      </Card>

      {/* Modales */}
      <PropietarioForm
        open={formOpen}
        onClose={handleFormClose}
        propietario={propietarioSeleccionado}
        modoEdicion={modoEdicion}
      />

      <PropietarioDetalle
        open={detalleOpen}
        onClose={handleDetalleClose}
        propietario={propietarioSeleccionado}
        onEditar={() => {
          handleDetalleClose();
          handleEditar(propietarioSeleccionado);
        }}
      />
    </Box>
  );
};

export default PropietariosPage;









