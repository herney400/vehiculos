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
  Search,
  Visibility,
  Refresh,
  Assignment,
  CheckCircle,
  Cancel,
  Warning,
} from '@mui/icons-material';
import { getInspecciones } from '../../../api/inspections';
import { getVehiculos } from '../../../api/fleet';
import { getConductores } from '../../../api/users';
import InspeccionDetalle from './InspeccionDetalle';

const InspeccionesPage = () => {
  const [inspecciones, setInspecciones] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [conductores, setConductores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroVehiculo, setFiltroVehiculo] = useState('');
  const [filtroConductor, setFiltroConductor] = useState('');

  // Paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modal
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [inspeccionSeleccionada, setInspeccionSeleccionada] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [inspeccionesData, vehiculosData, conductoresData] = await Promise.all([
        getInspecciones(),
        getVehiculos(),
        getConductores(),
      ]);
      setInspecciones(Array.isArray(inspeccionesData) ? inspeccionesData : inspeccionesData.results || []);
      setVehiculos(Array.isArray(vehiculosData) ? vehiculosData : vehiculosData.results || []);
      setConductores(Array.isArray(conductoresData) ? conductoresData : conductoresData.results || []);
    } catch (err) {
      setError('Error al cargar las inspecciones');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtrar inspecciones
  const inspeccionesFiltradas = inspecciones.filter((insp) => {
    const conductorNombre = insp.conductor_detalle?.first_name + ' ' + insp.conductor_detalle?.last_name;
    const vehiculoPlaca = insp.vehiculo_detalle?.placa || '';
    
    const matchBusqueda = busqueda === '' ||
      conductorNombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      vehiculoPlaca?.toLowerCase().includes(busqueda.toLowerCase());

    const matchEstado = filtroEstado === '' || insp.estado_calculado === filtroEstado;
    
    const vehiculoId = insp.vehiculo_detalle?.id || insp.vehiculo;
    const matchVehiculo = filtroVehiculo === '' || vehiculoId === filtroVehiculo;
    
    const conductorId = insp.conductor_detalle?.id || insp.conductor;
    const matchConductor = filtroConductor === '' || conductorId === filtroConductor;

    return matchBusqueda && matchEstado && matchVehiculo && matchConductor;
  });

  const handleVerDetalle = (inspeccion) => {
    setInspeccionSeleccionada(inspeccion);
    setDetalleOpen(true);
  };

  const getEstadoChip = (estado) => {
    switch (estado) {
      case 'APROBADA':
      case 'APROBADO':
        return <Chip size="small" icon={<CheckCircle />} label="Aprobada" color="success" />;
      case 'NO_APROBADA':
      case 'NO_APROBADO':
        return <Chip size="small" icon={<Cancel />} label="No Aprobada" color="error" />;
      case 'PENDIENTE':
        return <Chip size="small" icon={<Warning />} label="Pendiente" color="warning" />;
      default:
        return <Chip size="small" label={estado || 'N/A'} />;
    }
  };

  const formatFecha = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
          <Assignment color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h5" fontWeight={600}>
            Inspecciones Realizadas
          </Typography>
        </Box>
        <Chip 
          label={`${inspeccionesFiltradas.length} inspección(es)`} 
          color="primary" 
          variant="outlined" 
        />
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
              placeholder="Buscar por conductor o placa..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              sx={{ minWidth: 250 }}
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
                <MenuItem value="APROBADA">Aprobadas</MenuItem>
                <MenuItem value="NO_APROBADA">No Aprobadas</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Vehículo</InputLabel>
              <Select
                value={filtroVehiculo}
                label="Vehículo"
                onChange={(e) => setFiltroVehiculo(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {vehiculos.map((v) => (
                  <MenuItem key={v.id} value={v.id}>{v.placa}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Conductor</InputLabel>
              <Select
                value={filtroConductor}
                label="Conductor"
                onChange={(e) => setFiltroConductor(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {conductores.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.first_name} {c.last_name}
                  </MenuItem>
                ))}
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
                <TableCell>Fecha</TableCell>
                <TableCell>Conductor</TableCell>
                <TableCell>Vehículo</TableCell>
                <TableCell align="center">Salud</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {inspeccionesFiltradas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No se encontraron inspecciones
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                inspeccionesFiltradas
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((insp) => (
                    <TableRow key={insp.id} hover>
                      <TableCell>
                        <Typography variant="body2">
                          {formatFecha(insp.fecha)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {insp.conductor_detalle?.first_name} {insp.conductor_detalle?.last_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          @{insp.conductor_detalle?.username}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {insp.vehiculo_detalle?.placa || '-'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {insp.vehiculo_detalle?.marca} {insp.vehiculo_detalle?.modelo}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={insp.reporte_salud_detalle?.apto ? 'Apto' : 'No Apto'}
                          color={insp.reporte_salud_detalle?.apto ? 'success' : 'error'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        {getEstadoChip(insp.estado_calculado)}
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Ver detalle">
                          <IconButton size="small" onClick={() => handleVerDetalle(insp)}>
                            <Visibility />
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
          count={inspeccionesFiltradas.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Filas por página:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
        />
      </Card>

      {/* Modal de Detalle */}
      <InspeccionDetalle
        open={detalleOpen}
        onClose={() => {
          setDetalleOpen(false);
          setInspeccionSeleccionada(null);
        }}
        inspeccion={inspeccionSeleccionada}
      />
    </Box>
  );
};

export default InspeccionesPage;









