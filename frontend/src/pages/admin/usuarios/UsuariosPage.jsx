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
  PersonOff,
  PersonAdd,
  Refresh,
} from '@mui/icons-material';
import { getUsers, getRoles } from '../../../api/users';
import UsuarioForm from './UsuarioForm';
import UsuarioDetalle from './UsuarioDetalle';

const UsuariosPage = () => {
  // Estados para datos
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

  // Estados para paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Estados para modales
  const [formOpen, setFormOpen] = useState(false);
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  // Cargar datos
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [usuariosData, rolesData] = await Promise.all([
        getUsers(),
        getRoles(),
      ]);
      // Manejar respuesta paginada o array directo
      setUsuarios(Array.isArray(usuariosData) ? usuariosData : usuariosData.results || []);
      setRoles(Array.isArray(rolesData) ? rolesData : rolesData.results || []);
    } catch (err) {
      setError('Error al cargar los usuarios');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtrar usuarios
  const usuariosFiltrados = usuarios.filter((usuario) => {
    // Filtro por búsqueda
    const matchBusqueda = busqueda === '' || 
      usuario.username?.toLowerCase().includes(busqueda.toLowerCase()) ||
      usuario.email?.toLowerCase().includes(busqueda.toLowerCase()) ||
      usuario.first_name?.toLowerCase().includes(busqueda.toLowerCase()) ||
      usuario.last_name?.toLowerCase().includes(busqueda.toLowerCase()) ||
      usuario.documento_identidad?.toLowerCase().includes(busqueda.toLowerCase());

    // Filtro por rol
    const rolUsuario = usuario.rol_detalle?.codigo || usuario.rol?.codigo || '';
    const matchRol = filtroRol === '' || rolUsuario === filtroRol;

    // Filtro por estado
    const matchEstado = filtroEstado === '' || 
      (filtroEstado === 'activo' && usuario.activo) ||
      (filtroEstado === 'inactivo' && !usuario.activo);

    return matchBusqueda && matchRol && matchEstado;
  });

  // Handlers
  const handleNuevoUsuario = () => {
    setUsuarioSeleccionado(null);
    setModoEdicion(false);
    setFormOpen(true);
  };

  const handleEditarUsuario = (usuario) => {
    setUsuarioSeleccionado(usuario);
    setModoEdicion(true);
    setFormOpen(true);
  };

  const handleVerDetalle = (usuario) => {
    setUsuarioSeleccionado(usuario);
    setDetalleOpen(true);
  };

  const handleFormClose = (actualizado = false) => {
    setFormOpen(false);
    setUsuarioSeleccionado(null);
    if (actualizado) {
      fetchData();
    }
  };

  const handleDetalleClose = () => {
    setDetalleOpen(false);
    setUsuarioSeleccionado(null);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Obtener nombre del rol
  const getRolNombre = (usuario) => {
    return usuario.rol_detalle?.nombre || usuario.rol?.nombre || 'Sin rol';
  };

  const getRolColor = (usuario) => {
    const codigo = usuario.rol_detalle?.codigo || usuario.rol?.codigo;
    return codigo === 'ADMIN' ? 'primary' : 'secondary';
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
        <Typography variant="h5" fontWeight={600}>
          Gestión de Usuarios
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleNuevoUsuario}
        >
          Nuevo Usuario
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
              placeholder="Buscar por nombre, email, documento..."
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
              <InputLabel>Rol</InputLabel>
              <Select
                value={filtroRol}
                label="Rol"
                onChange={(e) => setFiltroRol(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {roles.map((rol) => (
                  <MenuItem key={rol.id} value={rol.codigo}>
                    {rol.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Estado</InputLabel>
              <Select
                value={filtroEstado}
                label="Estado"
                onChange={(e) => setFiltroEstado(e.target.value)}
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

      {/* Tabla de usuarios */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Usuario</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Teléfono</TableCell>
                <TableCell>Documento</TableCell>
                <TableCell>Rol</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {usuariosFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No se encontraron usuarios
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                usuariosFiltrados
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((usuario) => (
                    <TableRow key={usuario.id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {usuario.first_name} {usuario.last_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            @{usuario.username}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{usuario.email}</TableCell>
                      <TableCell>{usuario.telefono || '-'}</TableCell>
                      <TableCell>{usuario.documento_identidad || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={getRolNombre(usuario)}
                          color={getRolColor(usuario)}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={usuario.activo ? 'Activo' : 'Inactivo'}
                          color={usuario.activo ? 'success' : 'default'}
                          variant={usuario.activo ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Ver detalle">
                          <IconButton
                            size="small"
                            onClick={() => handleVerDetalle(usuario)}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar">
                          <IconButton
                            size="small"
                            onClick={() => handleEditarUsuario(usuario)}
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
          count={usuariosFiltrados.length}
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
      <UsuarioForm
        open={formOpen}
        onClose={handleFormClose}
        usuario={usuarioSeleccionado}
        modoEdicion={modoEdicion}
        roles={roles}
      />

      {/* Modal de Detalle */}
      <UsuarioDetalle
        open={detalleOpen}
        onClose={handleDetalleClose}
        usuario={usuarioSeleccionado}
        onEditar={() => {
          handleDetalleClose();
          handleEditarUsuario(usuarioSeleccionado);
        }}
      />
    </Box>
  );
};

export default UsuariosPage;

