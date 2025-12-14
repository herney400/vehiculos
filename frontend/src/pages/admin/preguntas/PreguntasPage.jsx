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
  Switch,
} from '@mui/material';
import {
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  Refresh,
  QuestionAnswer,
  HealthAndSafety,
  DirectionsCar,
} from '@mui/icons-material';
import { getPreguntas, deletePregunta, updatePregunta } from '../../../api/inspections';
import PreguntaForm from './PreguntaForm';
import PreguntaDetalle from './PreguntaDetalle';

const PreguntasPage = () => {
  const [preguntas, setPreguntas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroAmbito, setFiltroAmbito] = useState('');
  const [filtroNivelRiesgo, setFiltroNivelRiesgo] = useState('');
  const [filtroActiva, setFiltroActiva] = useState('');

  // Paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modales
  const [formOpen, setFormOpen] = useState(false);
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [preguntaSeleccionada, setPreguntaSeleccionada] = useState(null);

  const fetchPreguntas = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPreguntas();
      setPreguntas(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError('Error al cargar las preguntas');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreguntas();
  }, []);

  // Filtrar preguntas
  const preguntasFiltradas = preguntas.filter((p) => {
    const matchBusqueda = busqueda === '' ||
      p.texto?.toLowerCase().includes(busqueda.toLowerCase());

    const matchAmbito = filtroAmbito === '' || p.ambito === filtroAmbito;
    
    const nivelCodigo = p.nivel_riesgo_detalle?.codigo || '';
    const matchNivel = filtroNivelRiesgo === '' || nivelCodigo === filtroNivelRiesgo;
    
    const matchActiva = filtroActiva === '' || 
      (filtroActiva === 'activa' && p.activa) ||
      (filtroActiva === 'inactiva' && !p.activa);

    return matchBusqueda && matchAmbito && matchNivel && matchActiva;
  });

  const handleNueva = () => {
    setPreguntaSeleccionada(null);
    setFormOpen(true);
  };

  const handleEditar = (pregunta) => {
    setPreguntaSeleccionada(pregunta);
    setFormOpen(true);
  };

  const handleVerDetalle = (pregunta) => {
    setPreguntaSeleccionada(pregunta);
    setDetalleOpen(true);
  };

  const handleEliminar = async (pregunta) => {
    const textoCorto = pregunta.texto?.length > 50 
      ? pregunta.texto.substring(0, 50) + '...' 
      : pregunta.texto;
    
    if (!window.confirm(`¿Está seguro de desactivar la pregunta "${textoCorto}"?`)) {
      return;
    }
    
    try {
      setLoading(true);
      await deletePregunta(pregunta.id);
      await fetchPreguntas();
    } catch (err) {
      console.error('Error al eliminar:', err);
      setError(err.response?.data?.detail || 'Error al desactivar la pregunta');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActiva = async (pregunta) => {
    try {
      await updatePregunta(pregunta.id, { activa: !pregunta.activa });
      await fetchPreguntas();
    } catch (err) {
      console.error('Error al cambiar estado:', err);
      setError(err.response?.data?.detail || 'Error al cambiar el estado');
    }
  };

  const handleFormClose = (actualizado) => {
    setFormOpen(false);
    setPreguntaSeleccionada(null);
    if (actualizado) {
      fetchPreguntas();
    }
  };

  const getAmbitoChip = (ambito) => {
    if (ambito === 'SALUD') {
      return <Chip size="small" icon={<HealthAndSafety />} label="Salud" color="info" />;
    }
    return <Chip size="small" icon={<DirectionsCar />} label="Vehículo" color="primary" />;
  };

  const getNivelChip = (nivel) => {
    if (!nivel) return <Chip size="small" label="N/A" />;
    const color = nivel.codigo === 'ALTO' ? 'error' : 'success';
    return <Chip size="small" label={nivel.nombre} color={color} variant="outlined" />;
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
          <QuestionAnswer color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h5" fontWeight={600}>
            Configuración de Preguntas
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleNueva}
        >
          Nueva Pregunta
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Filtros */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Buscar por texto..."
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
              <InputLabel>Ámbito</InputLabel>
              <Select
                value={filtroAmbito}
                label="Ámbito"
                onChange={(e) => setFiltroAmbito(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="SALUD">Salud</MenuItem>
                <MenuItem value="VEHICULO">Vehículo</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Nivel Riesgo</InputLabel>
              <Select
                value={filtroNivelRiesgo}
                label="Nivel Riesgo"
                onChange={(e) => setFiltroNivelRiesgo(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="ALTO">Alto</MenuItem>
                <MenuItem value="BAJO">Bajo</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Estado</InputLabel>
              <Select
                value={filtroActiva}
                label="Estado"
                onChange={(e) => setFiltroActiva(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="activa">Activas</MenuItem>
                <MenuItem value="inactiva">Inactivas</MenuItem>
              </Select>
            </FormControl>
            <Tooltip title="Actualizar">
              <IconButton onClick={fetchPreguntas}>
                <Refresh />
              </IconButton>
            </Tooltip>
            <Chip 
              label={`${preguntasFiltradas.length} pregunta(s)`} 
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
                <TableCell>Pregunta</TableCell>
                <TableCell align="center">Ámbito</TableCell>
                <TableCell align="center">Nivel Riesgo</TableCell>
                <TableCell align="center">Resp. Correcta</TableCell>
                <TableCell align="center">Orden</TableCell>
                <TableCell align="center">Activa</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {preguntasFiltradas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No se encontraron preguntas
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                preguntasFiltradas
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((pregunta) => (
                    <TableRow key={pregunta.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 400 }}>
                          {pregunta.texto?.length > 80 
                            ? pregunta.texto.substring(0, 80) + '...'
                            : pregunta.texto
                          }
                        </Typography>
                        {pregunta.grupo_tipo_detalle && (
                          <Typography variant="caption" color="text.secondary">
                            Grupo: {pregunta.grupo_tipo_detalle.nombre}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {getAmbitoChip(pregunta.ambito)}
                      </TableCell>
                      <TableCell align="center">
                        {getNivelChip(pregunta.nivel_riesgo_detalle)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={pregunta.respuesta_correcta_es_si ? 'SI' : 'NO'}
                          color={pregunta.respuesta_correcta_es_si ? 'success' : 'warning'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        {pregunta.orden || '-'}
                      </TableCell>
                      <TableCell align="center">
                        <Switch
                          size="small"
                          checked={pregunta.activa}
                          onChange={() => handleToggleActiva(pregunta)}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Ver detalle">
                          <IconButton size="small" onClick={() => handleVerDetalle(pregunta)}>
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => handleEditar(pregunta)}>
                            <Edit />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Desactivar">
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={() => handleEliminar(pregunta)}
                          >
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
          count={preguntasFiltradas.length}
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

      {/* Modal Formulario */}
      <PreguntaForm
        open={formOpen}
        onClose={handleFormClose}
        pregunta={preguntaSeleccionada}
      />

      {/* Modal Detalle */}
      <PreguntaDetalle
        open={detalleOpen}
        onClose={() => {
          setDetalleOpen(false);
          setPreguntaSeleccionada(null);
        }}
        pregunta={preguntaSeleccionada}
      />
    </Box>
  );
};

export default PreguntasPage;

