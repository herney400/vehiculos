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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Grid,
  Paper,
} from '@mui/material';
import {
  Search,
  Visibility,
  Refresh,
  Notifications,
  NotificationsActive,
  Warning,
  Info,
  Error as ErrorIcon,
  CheckCircle,
  Person,
  Send,
  Delete,
} from '@mui/icons-material';
import { getNotificaciones, createNotificacion, deleteNotificacion } from '../../../api/notifications';
import { getUsers } from '../../../api/users';

const NotificacionesAdminPage = () => {
  const [notificaciones, setNotificaciones] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroLeida, setFiltroLeida] = useState('');

  // Paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modales
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [crearOpen, setCrearOpen] = useState(false);
  const [notificacionSeleccionada, setNotificacionSeleccionada] = useState(null);

  // Formulario nueva notificación
  const [nuevaNotificacion, setNuevaNotificacion] = useState({
    usuario_destino: '',
    titulo: '',
    mensaje: '',
    tipo: 'INFO',
    prioridad: 'MEDIA',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [notificacionesData, usuariosData] = await Promise.all([
        getNotificaciones(),
        getUsers(),
      ]);
      setNotificaciones(Array.isArray(notificacionesData) ? notificacionesData : notificacionesData.results || []);
      setUsuarios(Array.isArray(usuariosData) ? usuariosData : usuariosData.results || []);
    } catch (err) {
      setError('Error al cargar las notificaciones');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtrar notificaciones
  const notificacionesFiltradas = notificaciones.filter((notif) => {
    const matchBusqueda = busqueda === '' ||
      notif.titulo?.toLowerCase().includes(busqueda.toLowerCase()) ||
      notif.mensaje?.toLowerCase().includes(busqueda.toLowerCase());

    const matchTipo = filtroTipo === '' || notif.tipo === filtroTipo;
    
    const matchLeida = filtroLeida === '' ||
      (filtroLeida === 'leida' && notif.leida) ||
      (filtroLeida === 'no_leida' && !notif.leida);

    return matchBusqueda && matchTipo && matchLeida;
  });

  const handleVerDetalle = (notif) => {
    setNotificacionSeleccionada(notif);
    setDetalleOpen(true);
  };

  const handleCrearNotificacion = async () => {
    if (!nuevaNotificacion.usuario_destino || !nuevaNotificacion.titulo || !nuevaNotificacion.mensaje) {
      setError('Complete todos los campos obligatorios');
      return;
    }

    try {
      await createNotificacion(nuevaNotificacion);
      setCrearOpen(false);
      setNuevaNotificacion({
        usuario_destino: '',
        titulo: '',
        mensaje: '',
        tipo: 'INFO',
        prioridad: 'MEDIA',
      });
      fetchData();
    } catch (err) {
      setError('Error al crear la notificación');
    }
  };

  const handleEliminar = async (notif) => {
    if (window.confirm('¿Eliminar esta notificación?')) {
      try {
        await deleteNotificacion(notif.id);
        fetchData();
      } catch (err) {
        setError('Error al eliminar');
      }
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

  const getTipoIcon = (tipo) => {
    switch (tipo) {
      case 'ALERTA': return <Warning color="warning" />;
      case 'ERROR': return <ErrorIcon color="error" />;
      case 'EXITO': return <CheckCircle color="success" />;
      default: return <Info color="info" />;
    }
  };

  const getTipoChip = (tipo) => {
    const colors = {
      'INFO': 'info',
      'ALERTA': 'warning',
      'ERROR': 'error',
      'EXITO': 'success',
    };
    return <Chip size="small" label={tipo} color={colors[tipo] || 'default'} />;
  };

  // Estadísticas
  const totalNotificaciones = notificaciones.length;
  const noLeidas = notificaciones.filter(n => !n.leida).length;
  const alertas = notificaciones.filter(n => n.tipo === 'ALERTA' || n.tipo === 'ERROR').length;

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
          <Notifications color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h5" fontWeight={600}>
            Gestión de Notificaciones
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Send />}
          onClick={() => setCrearOpen(true)}
        >
          Nueva Notificación
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Estadísticas */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.lighter' }}>
            <Typography variant="h4" fontWeight={700} color="primary.main">
              {totalNotificaciones}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'info.lighter' }}>
            <Typography variant="h4" fontWeight={700} color="info.main">
              {noLeidas}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              No Leídas
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'warning.lighter' }}>
            <Typography variant="h4" fontWeight={700} color="warning.main">
              {alertas}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Alertas/Errores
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
              placeholder="Buscar..."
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
              <InputLabel>Tipo</InputLabel>
              <Select
                value={filtroTipo}
                label="Tipo"
                onChange={(e) => setFiltroTipo(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="INFO">Info</MenuItem>
                <MenuItem value="ALERTA">Alerta</MenuItem>
                <MenuItem value="ERROR">Error</MenuItem>
                <MenuItem value="EXITO">Éxito</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>Estado</InputLabel>
              <Select
                value={filtroLeida}
                label="Estado"
                onChange={(e) => setFiltroLeida(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="leida">Leídas</MenuItem>
                <MenuItem value="no_leida">No Leídas</MenuItem>
              </Select>
            </FormControl>
            <Tooltip title="Actualizar">
              <IconButton onClick={fetchData}>
                <Refresh />
              </IconButton>
            </Tooltip>
            <Chip
              label={`${notificacionesFiltradas.length} notificación(es)`}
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
                <TableCell>Destinatario</TableCell>
                <TableCell>Título</TableCell>
                <TableCell align="center">Tipo</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {notificacionesFiltradas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No se encontraron notificaciones
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                notificacionesFiltradas
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((notif) => (
                    <TableRow key={notif.id} hover sx={{ bgcolor: notif.leida ? 'transparent' : 'action.hover' }}>
                      <TableCell>
                        <Typography variant="body2">
                          {formatFecha(notif.fecha_creacion)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Person fontSize="small" color="action" />
                          <Typography variant="body2">
                            {notif.usuario_destino_detalle?.first_name} {notif.usuario_destino_detalle?.last_name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getTipoIcon(notif.tipo)}
                          <Typography variant="body2" fontWeight={notif.leida ? 400 : 600}>
                            {notif.titulo}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        {getTipoChip(notif.tipo)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          icon={notif.leida ? <CheckCircle /> : <NotificationsActive />}
                          label={notif.leida ? 'Leída' : 'No leída'}
                          color={notif.leida ? 'default' : 'primary'}
                          variant={notif.leida ? 'outlined' : 'filled'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Ver detalle">
                          <IconButton size="small" onClick={() => handleVerDetalle(notif)}>
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton size="small" color="error" onClick={() => handleEliminar(notif)}>
                            <Delete />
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
          count={notificacionesFiltradas.length}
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
            {notificacionSeleccionada && getTipoIcon(notificacionSeleccionada.tipo)}
            <Typography variant="h6">Detalle de Notificación</Typography>
          </Box>
        </DialogTitle>
        <Divider />
        <DialogContent>
          {notificacionSeleccionada && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="h6">{notificacionSeleccionada.titulo}</Typography>
              <Typography variant="body1">{notificacionSeleccionada.mensaje}</Typography>
              <Divider />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Chip label={`Tipo: ${notificacionSeleccionada.tipo}`} size="small" />
                <Chip label={`Prioridad: ${notificacionSeleccionada.prioridad}`} size="small" />
                <Chip 
                  label={notificacionSeleccionada.leida ? 'Leída' : 'No leída'} 
                  size="small"
                  color={notificacionSeleccionada.leida ? 'default' : 'primary'}
                />
              </Box>
              <Typography variant="caption" color="text.secondary">
                Enviada: {formatFecha(notificacionSeleccionada.fecha_creacion)}
                {notificacionSeleccionada.fecha_lectura && (
                  <> • Leída: {formatFecha(notificacionSeleccionada.fecha_lectura)}</>
                )}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetalleOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Modal Crear Notificación */}
      <Dialog open={crearOpen} onClose={() => setCrearOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Enviar Nueva Notificación</DialogTitle>
        <Divider />
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth required>
              <InputLabel>Destinatario</InputLabel>
              <Select
                value={nuevaNotificacion.usuario_destino}
                label="Destinatario"
                onChange={(e) => setNuevaNotificacion({ ...nuevaNotificacion, usuario_destino: e.target.value })}
              >
                {usuarios.map((u) => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.first_name} {u.last_name} (@{u.username})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Título"
              value={nuevaNotificacion.titulo}
              onChange={(e) => setNuevaNotificacion({ ...nuevaNotificacion, titulo: e.target.value })}
              required
              fullWidth
            />
            <TextField
              label="Mensaje"
              value={nuevaNotificacion.mensaje}
              onChange={(e) => setNuevaNotificacion({ ...nuevaNotificacion, mensaje: e.target.value })}
              required
              fullWidth
              multiline
              rows={3}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={nuevaNotificacion.tipo}
                  label="Tipo"
                  onChange={(e) => setNuevaNotificacion({ ...nuevaNotificacion, tipo: e.target.value })}
                >
                  <MenuItem value="INFO">Información</MenuItem>
                  <MenuItem value="ALERTA">Alerta</MenuItem>
                  <MenuItem value="ERROR">Error</MenuItem>
                  <MenuItem value="EXITO">Éxito</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Prioridad</InputLabel>
                <Select
                  value={nuevaNotificacion.prioridad}
                  label="Prioridad"
                  onChange={(e) => setNuevaNotificacion({ ...nuevaNotificacion, prioridad: e.target.value })}
                >
                  <MenuItem value="BAJA">Baja</MenuItem>
                  <MenuItem value="MEDIA">Media</MenuItem>
                  <MenuItem value="ALTA">Alta</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setCrearOpen(false)}>Cancelar</Button>
          <Button variant="contained" startIcon={<Send />} onClick={handleCrearNotificacion}>
            Enviar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NotificacionesAdminPage;

