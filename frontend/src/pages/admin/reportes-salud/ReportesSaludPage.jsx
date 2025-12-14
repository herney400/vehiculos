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
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  Grid,
  Paper,
} from '@mui/material';
import {
  Search,
  Visibility,
  Refresh,
  HealthAndSafety,
  CheckCircle,
  Cancel,
  Person,
  CalendarMonth,
} from '@mui/icons-material';
import { getReportesSalud } from '../../../api/inspections';
import { getConductores } from '../../../api/users';

const ReportesSaludPage = () => {
  const [reportes, setReportes] = useState([]);
  const [conductores, setConductores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroApto, setFiltroApto] = useState('');
  const [filtroConductor, setFiltroConductor] = useState('');

  // Paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modal
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [reporteSeleccionado, setReporteSeleccionado] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [reportesData, conductoresData] = await Promise.all([
        getReportesSalud(),
        getConductores(),
      ]);
      setReportes(Array.isArray(reportesData) ? reportesData : reportesData.results || []);
      setConductores(Array.isArray(conductoresData) ? conductoresData : conductoresData.results || []);
    } catch (err) {
      setError('Error al cargar los reportes de salud');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtrar reportes
  const reportesFiltrados = reportes.filter((reporte) => {
    const conductorNombre = reporte.conductor_detalle
      ? `${reporte.conductor_detalle.first_name} ${reporte.conductor_detalle.last_name}`
      : '';

    const matchBusqueda = busqueda === '' ||
      conductorNombre.toLowerCase().includes(busqueda.toLowerCase());

    const matchApto = filtroApto === '' ||
      (filtroApto === 'apto' && reporte.apto) ||
      (filtroApto === 'no_apto' && !reporte.apto);

    const conductorId = reporte.conductor_detalle?.id || reporte.conductor;
    const matchConductor = filtroConductor === '' || conductorId === filtroConductor;

    return matchBusqueda && matchApto && matchConductor;
  });

  const handleVerDetalle = (reporte) => {
    setReporteSeleccionado(reporte);
    setDetalleOpen(true);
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

  // Estadísticas rápidas
  const totalReportes = reportes.length;
  const totalAptos = reportes.filter(r => r.apto).length;
  const totalNoAptos = reportes.filter(r => !r.apto).length;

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
          <HealthAndSafety color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h5" fontWeight={600}>
            Reportes de Salud
          </Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} action={
          <Button color="inherit" size="small" onClick={fetchData}>Reintentar</Button>
        }>
          {error}
        </Alert>
      )}

      {/* Estadísticas */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.lighter' }}>
            <Typography variant="h4" fontWeight={700} color="primary.main">
              {totalReportes}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Reportes
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.lighter' }}>
            <Typography variant="h4" fontWeight={700} color="success.main">
              {totalAptos}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Aptos
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'error.lighter' }}>
            <Typography variant="h4" fontWeight={700} color="error.main">
              {totalNoAptos}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              No Aptos
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filtros */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Buscar por conductor..."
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
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>Estado</InputLabel>
              <Select
                value={filtroApto}
                label="Estado"
                onChange={(e) => setFiltroApto(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="apto">Aptos</MenuItem>
                <MenuItem value="no_apto">No Aptos</MenuItem>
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
            <Chip
              label={`${reportesFiltrados.length} reporte(s)`}
              color="primary"
              variant="outlined"
            />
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
                <TableCell align="center">Estado</TableCell>
                <TableCell>Observaciones</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reportesFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No se encontraron reportes de salud
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                reportesFiltrados
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((reporte) => (
                    <TableRow key={reporte.id} hover>
                      <TableCell>
                        <Typography variant="body2">
                          {formatFecha(reporte.fecha)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Person fontSize="small" color="action" />
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {reporte.conductor_detalle?.first_name} {reporte.conductor_detalle?.last_name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              @{reporte.conductor_detalle?.username}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          icon={reporte.apto ? <CheckCircle /> : <Cancel />}
                          label={reporte.apto ? 'APTO' : 'NO APTO'}
                          color={reporte.apto ? 'success' : 'error'}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 300 }}>
                          {reporte.observaciones
                            ? (reporte.observaciones.length > 50
                                ? reporte.observaciones.substring(0, 50) + '...'
                                : reporte.observaciones)
                            : '-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Ver detalle">
                          <IconButton size="small" onClick={() => handleVerDetalle(reporte)}>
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
          count={reportesFiltrados.length}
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
      <Dialog open={detalleOpen} onClose={() => setDetalleOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <HealthAndSafety color={reporteSeleccionado?.apto ? 'success' : 'error'} />
            <Typography variant="h6">Detalle del Reporte de Salud</Typography>
          </Box>
        </DialogTitle>
        <Divider />
        <DialogContent>
          {reporteSeleccionado && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Estado */}
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <Chip
                  icon={reporteSeleccionado.apto ? <CheckCircle /> : <Cancel />}
                  label={reporteSeleccionado.apto ? 'CONDUCTOR APTO' : 'CONDUCTOR NO APTO'}
                  color={reporteSeleccionado.apto ? 'success' : 'error'}
                  sx={{ fontSize: '1rem', py: 2.5, px: 2 }}
                />
              </Box>

              {/* Info del conductor */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Person color="primary" />
                  <Typography variant="subtitle2" color="text.secondary">
                    Conductor
                  </Typography>
                </Box>
                <Typography variant="body1" fontWeight={500}>
                  {reporteSeleccionado.conductor_detalle?.first_name} {reporteSeleccionado.conductor_detalle?.last_name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  @{reporteSeleccionado.conductor_detalle?.username} • {reporteSeleccionado.conductor_detalle?.email}
                </Typography>
              </Paper>

              {/* Fecha */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <CalendarMonth color="primary" />
                  <Typography variant="subtitle2" color="text.secondary">
                    Fecha del Reporte
                  </Typography>
                </Box>
                <Typography variant="body1">
                  {formatFecha(reporteSeleccionado.fecha)}
                </Typography>
              </Paper>

              {/* Observaciones */}
              {reporteSeleccionado.observaciones && (
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Observaciones
                  </Typography>
                  <Typography variant="body2">
                    {reporteSeleccionado.observaciones}
                  </Typography>
                </Paper>
              )}
            </Box>
          )}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDetalleOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReportesSaludPage;









