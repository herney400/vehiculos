import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
  CircularProgress,
  Alert,
  Divider,
  Typography,
  IconButton,
  Chip,
  Paper,
} from '@mui/material';
import { Save, Cancel, Add, Delete } from '@mui/icons-material';
import { createPregunta, updatePregunta, getTiposRespuesta, getNivelesRiesgo, getGruposTipo } from '../../../api/inspections';

const PreguntaForm = ({ open, onClose, pregunta }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingMaestros, setLoadingMaestros] = useState(true);

  // Maestros
  const [tiposRespuesta, setTiposRespuesta] = useState([]);
  const [nivelesRiesgo, setNivelesRiesgo] = useState([]);
  const [gruposTipo, setGruposTipo] = useState([]);

  // Formulario
  const [formData, setFormData] = useState({
    texto: '',
    ambito: 'VEHICULO',
    tipo_respuesta: '',
    nivel_riesgo: '',
    grupo_tipo: '',
    respuesta_correcta_es_si: true,
    orden: 0,
    activa: true,
    opciones_lista: null,
  });

  // Para opciones de lista
  const [opciones, setOpciones] = useState([]);
  const [nuevaOpcion, setNuevaOpcion] = useState('');

  useEffect(() => {
    if (open) {
      fetchMaestros();
      if (pregunta) {
        setFormData({
          texto: pregunta.texto || '',
          ambito: pregunta.ambito || 'VEHICULO',
          tipo_respuesta: pregunta.tipo_respuesta || '',
          nivel_riesgo: pregunta.nivel_riesgo || '',
          grupo_tipo: pregunta.grupo_tipo || '',
          respuesta_correcta_es_si: pregunta.respuesta_correcta_es_si ?? true,
          orden: pregunta.orden || 0,
          activa: pregunta.activa ?? true,
          opciones_lista: pregunta.opciones_lista || null,
        });
        // Cargar opciones existentes
        if (pregunta.opciones_lista?.opciones) {
          setOpciones(pregunta.opciones_lista.opciones);
        } else {
          setOpciones([]);
        }
      } else {
        setFormData({
          texto: '',
          ambito: 'VEHICULO',
          tipo_respuesta: '',
          nivel_riesgo: '',
          grupo_tipo: '',
          respuesta_correcta_es_si: true,
          orden: 0,
          activa: true,
          opciones_lista: null,
        });
        setOpciones([]);
      }
      setNuevaOpcion('');
      setError(null);
    }
  }, [open, pregunta]);

  const fetchMaestros = async () => {
    try {
      setLoadingMaestros(true);
      const [tipos, niveles, grupos] = await Promise.all([
        getTiposRespuesta(),
        getNivelesRiesgo(),
        getGruposTipo(),
      ]);
      setTiposRespuesta(Array.isArray(tipos) ? tipos : tipos.results || []);
      setNivelesRiesgo(Array.isArray(niveles) ? niveles : niveles.results || []);
      setGruposTipo(Array.isArray(grupos) ? grupos : grupos.results || []);
    } catch (err) {
      console.error('Error cargando maestros:', err);
    } finally {
      setLoadingMaestros(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Funciones para manejar opciones de lista
  const handleAgregarOpcion = () => {
    if (nuevaOpcion.trim() && !opciones.includes(nuevaOpcion.trim())) {
      setOpciones([...opciones, nuevaOpcion.trim()]);
      setNuevaOpcion('');
    }
  };

  const handleEliminarOpcion = (index) => {
    setOpciones(opciones.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAgregarOpcion();
    }
  };

  // Verificar si el tipo seleccionado es LISTA_OPCIONES
  const tipoSeleccionado = tiposRespuesta.find(t => t.id === formData.tipo_respuesta);
  const esListaOpciones = tipoSeleccionado?.codigo === 'LISTA_OPCIONES';

  const handleSubmit = async () => {
    if (!formData.texto.trim()) {
      setError('El texto de la pregunta es obligatorio');
      return;
    }
    if (!formData.tipo_respuesta) {
      setError('El tipo de respuesta es obligatorio');
      return;
    }
    if (!formData.nivel_riesgo) {
      setError('El nivel de riesgo es obligatorio');
      return;
    }
    // Validar opciones si es tipo lista
    if (esListaOpciones && opciones.length < 2) {
      setError('Debe agregar al menos 2 opciones para lista de opciones');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const dataToSend = {
        ...formData,
        grupo_tipo: formData.grupo_tipo || null,
        opciones_lista: esListaOpciones ? { opciones: opciones } : null,
      };

      if (pregunta) {
        await updatePregunta(pregunta.id, dataToSend);
      } else {
        await createPregunta(dataToSend);
      }

      onClose(true);
    } catch (err) {
      console.error('Error:', err);
      setError(err.response?.data?.detail || 'Error al guardar la pregunta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <DialogTitle>
        {pregunta ? 'Editar Pregunta' : 'Nueva Pregunta'}
      </DialogTitle>
      <Divider />
      <DialogContent>
        {loadingMaestros ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {error && (
              <Alert severity="error" onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            <TextField
              label="Texto de la Pregunta"
              name="texto"
              value={formData.texto}
              onChange={handleChange}
              fullWidth
              required
              multiline
              rows={3}
              placeholder="Ej: ¿El vehículo tiene las luces en buen estado?"
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth required>
                <InputLabel>Ámbito</InputLabel>
                <Select
                  name="ambito"
                  value={formData.ambito}
                  label="Ámbito"
                  onChange={handleChange}
                >
                  <MenuItem value="SALUD">Salud del Conductor</MenuItem>
                  <MenuItem value="VEHICULO">Estado del Vehículo</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="Orden"
                name="orden"
                type="number"
                value={formData.orden}
                onChange={handleChange}
                sx={{ width: 120 }}
                inputProps={{ min: 0 }}
              />
            </Box>

            <FormControl fullWidth required>
              <InputLabel>Tipo de Respuesta</InputLabel>
              <Select
                name="tipo_respuesta"
                value={formData.tipo_respuesta}
                label="Tipo de Respuesta"
                onChange={handleChange}
              >
                {tiposRespuesta.map((tipo) => (
                  <MenuItem key={tipo.id} value={tipo.id}>
                    {tipo.nombre} ({tipo.codigo})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel>Nivel de Riesgo</InputLabel>
              <Select
                name="nivel_riesgo"
                value={formData.nivel_riesgo}
                label="Nivel de Riesgo"
                onChange={handleChange}
              >
                {nivelesRiesgo.map((nivel) => (
                  <MenuItem key={nivel.id} value={nivel.id}>
                    {nivel.nombre} {nivel.bloquea_operacion && '(Bloquea operación)'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Grupo/Tipo (Opcional)</InputLabel>
              <Select
                name="grupo_tipo"
                value={formData.grupo_tipo}
                label="Grupo/Tipo (Opcional)"
                onChange={handleChange}
              >
                <MenuItem value="">Sin grupo</MenuItem>
                {gruposTipo.map((grupo) => (
                  <MenuItem key={grupo.id} value={grupo.id}>
                    {grupo.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Opciones para Lista de Opciones */}
            {esListaOpciones && (
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'info.lighter' }}>
                <Typography variant="subtitle2" gutterBottom color="info.dark">
                  📋 Opciones de la Lista
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                  Agregue las opciones que el conductor podrá seleccionar
                </Typography>
                
                {/* Campo para agregar nueva opción */}
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Escriba una opción y presione Enter"
                    value={nuevaOpcion}
                    onChange={(e) => setNuevaOpcion(e.target.value)}
                    onKeyPress={handleKeyPress}
                  />
                  <IconButton 
                    color="primary" 
                    onClick={handleAgregarOpcion}
                    disabled={!nuevaOpcion.trim()}
                  >
                    <Add />
                  </IconButton>
                </Box>

                {/* Lista de opciones agregadas */}
                {opciones.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    No hay opciones agregadas
                  </Typography>
                ) : (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {opciones.map((opcion, index) => (
                      <Chip
                        key={index}
                        label={opcion}
                        onDelete={() => handleEliminarOpcion(index)}
                        deleteIcon={<Delete />}
                        color="info"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                )}

                {opciones.length > 0 && opciones.length < 2 && (
                  <Typography variant="caption" color="warning.main" sx={{ mt: 1, display: 'block' }}>
                    ⚠️ Agregue al menos 2 opciones
                  </Typography>
                )}
              </Paper>
            )}

            <Divider />

            <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Configuración de Respuesta Correcta
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    name="respuesta_correcta_es_si"
                    checked={formData.respuesta_correcta_es_si}
                    onChange={handleChange}
                  />
                }
                label={
                  formData.respuesta_correcta_es_si
                    ? '"SI" es la respuesta positiva/correcta'
                    : '"NO" es la respuesta positiva/correcta'
                }
              />
              <Typography variant="caption" color="text.secondary" display="block">
                Ejemplo: Para "¿Las luces funcionan?", SI es correcto. 
                Para "¿Tomó medicamentos?", NO es correcto.
              </Typography>
            </Box>

            <FormControlLabel
              control={
                <Switch
                  name="activa"
                  checked={formData.activa}
                  onChange={handleChange}
                />
              }
              label="Pregunta activa"
            />
          </Box>
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={() => onClose(false)}
          startIcon={<Cancel />}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          startIcon={loading ? <CircularProgress size={20} /> : <Save />}
          disabled={loading || loadingMaestros}
        >
          {pregunta ? 'Guardar Cambios' : 'Crear Pregunta'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PreguntaForm;

