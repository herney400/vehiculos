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
  DirectionsCar,
} from '@mui/icons-material';
import { getVehiculos, getSectores, getPropietarios } from '../../../api/fleet';
import VehiculoForm from './VehiculoForm';
import VehiculoDetalle from './VehiculoDetalle';

const VehiculosPage = () => {
  // Estados para datos
  const [vehiculos, setVehiculos] = useState([]);
  const [sectores, setSectores] = useState([]);
  const [propietarios, setPropietarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroSector, setFiltroSector] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('');

  // Estados para paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Estados para modales
  const [formOpen, setFormOpen] = useState(false);
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  // Cargar datos
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [vehiculosData, sectoresData, propietariosData] = await Promise.all([
        getVehiculos(),
        getSectores(),
        getPropietarios(),
      ]);
      setVehiculos(Array.isArray(vehiculosData) ? vehiculosData : vehiculosData.results || []);
      setSectores(Array.isArray(sectoresData) ? sectoresData : sectoresData.results || []);
      setPropietarios(Array.isArray(propietariosData) ? propietariosData : propietariosData.results || []);
    } catch (err) {
      setError('Error al cargar los vehículos');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtrar vehículos
  const vehiculosFiltrados = vehiculos.filter((vehiculo) => {
    const matchBusqueda = busqueda === '' ||
      vehiculo.placa?.toLowerCase().includes(busqueda.toLowerCase()) ||
      vehiculo.marca?.toLowerCase().includes(busqueda.toLowerCase()) ||
      vehiculo.modelo?.toLowerCase().includes(busqueda.toLowerCase()) ||
      vehiculo.color?.toLowerCase().includes(busqueda.toLowerCase());

    const matchEstado = filtroEstado === '' || vehiculo.estado_operativo === filtroEstado;

    const sectorId = vehiculo.sector_detalle?.id || vehiculo.sector;
    const matchSector = filtroSector === '' || sectorId === filtroSector;

    const matchActivo = filtroActivo === '' ||
      (filtroActivo === 'activo' && vehiculo.activo) ||
      (filtroActivo === 'inactivo' && !vehiculo.activo);

    return matchBusqueda && matchEstado && matchSector && matchActivo;
  });

  // Handlers
  const handleNuevoVehiculo = () => {
    setVehiculoSeleccionado(null);
    setModoEdicion(false);
    setFormOpen(true);
  };

  const handleEditarVehiculo = (vehiculo) => {
    setVehiculoSeleccionado(vehiculo);
    setModoEdicion(true);
    setFormOpen(true);
  };

  const handleVerDetalle = (vehiculo) => {
    setVehiculoSeleccionado(vehiculo);
    setDetalleOpen(true);
  };

  const handleFormClose = (actualizado = false) => {
    setFormOpen(false);
    setVehiculoSeleccionado(null);
    if (actualizado) {
      fetchData();
    }
  };

  const handleDetalleClose = () => {
    setDetalleOpen(false);
    setVehiculoSeleccionado(null);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Obtener nombre del sector
  const getSectorNombre = (vehiculo) => {
    return vehiculo.sector_detalle?.nombre || 'Sin sector';
  };

  // Obtener color del estado
  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'OPERATIVO':
        return 'success';
      case 'NO_OPERATIVO':
        return 'error';
      default:
        return 'default';
    }
  };

  const getEstadoLabel = (estado) => {
    switch (estado) {
      case 'OPERATIVO':
        return 'Operativo';
      case 'NO_OPERATIVO':
        return 'No Operativo';
      default:
        return estado;
    }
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
          <DirectionsCar color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h5" fontWeight={600}>
            Gestión de Vehículos
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleNuevoVehiculo}
        >
          Nuevo Vehículo
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} action={
          <Button color="inherit" size="small" onClick={fetchData}>
            Reintentar
          </Button>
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
              placeholder="Buscar por placa, marca, modelo, color..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              sx={{ minWidth: 280 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Estado</InputLabel>
              <Select
                value={filtroEstado}
                label="Estado"
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="OPERATIVO">Operativo</MenuItem>
                <MenuItem value="NO_OPERATIVO">No Operativo</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Sector</InputLabel>
              <Select
                value={filtroSector}
                label="Sector"
                onChange={(e) => setFiltroSector(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {sectores.map((sector) => (
                  <MenuItem key={sector.id} value={sector.id}>
                    {sector.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Activo</InputLabel>
              <Select
                value={filtroActivo}
                label="Activo"
                onChange={(e) => setFiltroActivo(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="activo">Activos</MenuItem>
                <MenuItem value="inactivo">Inactivos</MenuItem>
              </Select>
            </FormControl>
            <Tooltip title="Actualizar lista">
              <IconButton onClick={fetchData}>
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>

      {/* Tabla de vehículos */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Placa</TableCell>
                <TableCell>Propietario</TableCell>
                <TableCell>Sector</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Activo</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vehiculosFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No se encontraron vehículos
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                vehiculosFiltrados
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((vehiculo) => (
                    <TableRow key={vehiculo.id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {vehiculo.placa}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {vehiculo.marca} {vehiculo.modelo}
                            {vehiculo.numero_interno && ` • #${vehiculo.numero_interno}`}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                          {vehiculo.propietario_detalle?.nombre || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={getSectorNombre(vehiculo)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={getEstadoLabel(vehiculo.estado_operativo)}
                          color={getEstadoColor(vehiculo.estado_operativo)}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={vehiculo.activo ? 'Sí' : 'No'}
                          color={vehiculo.activo ? 'success' : 'default'}
                          variant={vehiculo.activo ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Ver detalle">
                          <IconButton
                            size="small"
                            onClick={() => handleVerDetalle(vehiculo)}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar">
                          <IconButton
                            size="small"
                            onClick={() => handleEditarVehiculo(vehiculo)}
                          >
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
          count={vehiculosFiltrados.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Filas por página:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} de ${count}`
          }
        />
      </Card>

      {/* Modal de Formulario */}
      <VehiculoForm
        open={formOpen}
        onClose={handleFormClose}
        vehiculo={vehiculoSeleccionado}
        modoEdicion={modoEdicion}
        sectores={sectores}
        propietarios={propietarios}
      />

      {/* Modal de Detalle */}
      <VehiculoDetalle
        open={detalleOpen}
        onClose={handleDetalleClose}
        vehiculo={vehiculoSeleccionado}
        onEditar={() => {
          handleDetalleClose();
          handleEditarVehiculo(vehiculoSeleccionado);
        }}
      />
    </Box>
  );
};

export default VehiculosPage;

