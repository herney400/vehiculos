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
  Map,
} from '@mui/icons-material';
import { getSectores } from '../../../api/fleet';
import SectorForm from './SectorForm';
import SectorDetalle from './SectorDetalle';

const SectoresPage = () => {
  // Estados para datos
  const [sectores, setSectores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('');

  // Estados para paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Estados para modales
  const [formOpen, setFormOpen] = useState(false);
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [sectorSeleccionado, setSectorSeleccionado] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  // Cargar datos
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSectores();
      setSectores(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError('Error al cargar los sectores');
      console.error('Error fetching sectores:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtrar sectores
  const sectoresFiltrados = sectores.filter((sector) => {
    const matchBusqueda = busqueda === '' ||
      sector.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      sector.codigo?.toLowerCase().includes(busqueda.toLowerCase()) ||
      sector.descripcion?.toLowerCase().includes(busqueda.toLowerCase());

    const matchActivo = filtroActivo === '' ||
      (filtroActivo === 'activo' && sector.activo) ||
      (filtroActivo === 'inactivo' && !sector.activo);

    return matchBusqueda && matchActivo;
  });

  // Handlers
  const handleNuevoSector = () => {
    setSectorSeleccionado(null);
    setModoEdicion(false);
    setFormOpen(true);
  };

  const handleEditarSector = (sector) => {
    setSectorSeleccionado(sector);
    setModoEdicion(true);
    setFormOpen(true);
  };

  const handleVerDetalle = (sector) => {
    setSectorSeleccionado(sector);
    setDetalleOpen(true);
  };

  const handleFormClose = (actualizado = false) => {
    setFormOpen(false);
    setSectorSeleccionado(null);
    if (actualizado) {
      fetchData();
    }
  };

  const handleDetalleClose = () => {
    setDetalleOpen(false);
    setSectorSeleccionado(null);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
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
          <Map color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h5" fontWeight={600}>
            Gestión de Sectores
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleNuevoSector}
        >
          Nuevo Sector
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
              placeholder="Buscar por nombre, código, descripción..."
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
            <Tooltip title="Actualizar lista">
              <IconButton onClick={fetchData}>
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>

      {/* Tabla de sectores */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Código</TableCell>
                <TableCell>Descripción</TableCell>
                <TableCell align="center">Vehículos</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sectoresFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No se encontraron sectores
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                sectoresFiltrados
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((sector) => (
                    <TableRow key={sector.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {sector.nombre}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {sector.codigo ? (
                          <Chip size="small" label={sector.codigo} variant="outlined" />
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 250 }}>
                          {sector.descripcion || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={sector.cantidad_vehiculos || 0}
                          color={sector.cantidad_vehiculos > 0 ? 'primary' : 'default'}
                          variant={sector.cantidad_vehiculos > 0 ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={sector.activo ? 'Activo' : 'Inactivo'}
                          color={sector.activo ? 'success' : 'default'}
                          variant={sector.activo ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Ver detalle">
                          <IconButton
                            size="small"
                            onClick={() => handleVerDetalle(sector)}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar">
                          <IconButton
                            size="small"
                            onClick={() => handleEditarSector(sector)}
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
          count={sectoresFiltrados.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Filas por página:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} de ${count}`
          }
        />
      </Card>

      {/* Modal de Formulario */}
      <SectorForm
        open={formOpen}
        onClose={handleFormClose}
        sector={sectorSeleccionado}
        modoEdicion={modoEdicion}
      />

      {/* Modal de Detalle */}
      <SectorDetalle
        open={detalleOpen}
        onClose={handleDetalleClose}
        sector={sectorSeleccionado}
        onEditar={() => {
          handleDetalleClose();
          handleEditarSector(sectorSeleccionado);
        }}
        onActualizado={fetchData}
      />
    </Box>
  );
};

export default SectoresPage;
