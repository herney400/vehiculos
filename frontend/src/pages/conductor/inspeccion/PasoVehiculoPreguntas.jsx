import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Divider,
  Alert,
  Chip,
} from '@mui/material';
import { Checklist } from '@mui/icons-material';

const PasoVehiculoPreguntas = ({ preguntas, formData, setFormData, onAdvertencia, limpiarAdvertencia }) => {
  const [respuestas, setRespuestas] = useState({});

  // Inicializar respuestas desde formData si existen
  useEffect(() => {
    if (formData.respuestas_vehiculo.length > 0) {
      const resp = {};
      formData.respuestas_vehiculo.forEach((r) => {
        resp[r.pregunta_id] = r.valor;
      });
      setRespuestas(resp);
    }
  }, []);

  const handleRespuesta = (preguntaId, valor, pregunta) => {
    const nuevasRespuestas = {
      ...respuestas,
      [preguntaId]: valor,
    };
    setRespuestas(nuevasRespuestas);

    // Convertir a formato para el API
    const respuestasArray = Object.entries(nuevasRespuestas).map(([id, val]) => ({
      pregunta_id: parseInt(id),
      valor: val,
    }));

    setFormData({
      ...formData,
      respuestas_vehiculo: respuestasArray,
    });

    // Verificar si hay bloqueo por respuesta crítica
    const esRiesgoAlto = pregunta.nivel_riesgo?.nombre === 'ALTO' || 
                        pregunta.nivel_riesgo?.bloquea_inspeccion;
    // Para preguntas del vehículo, respuesta negativa indica problema
    const esRespuestaNegativa = valor === 'NO' || 
                                valor === 'MALO' || 
                                valor === 'DEFICIENTE' ||
                                valor === 'no' ||
                                valor === 'false' ||
                                valor === false;

    if (esRiesgoAlto && esRespuestaNegativa) {
      onAdvertencia(
        `El vehículo presenta una falla crítica en: "${pregunta.texto}". ` +
        'La inspección se guardará pero el vehículo quedará marcado como NO APROBADO.'
      );
    }
  };

  // Agrupar preguntas por grupo_tipo si existe
  const preguntasAgrupadas = preguntas.reduce((acc, pregunta) => {
    const grupo = pregunta.grupo_tipo?.nombre || 'General';
    if (!acc[grupo]) {
      acc[grupo] = [];
    }
    acc[grupo].push(pregunta);
    return acc;
  }, {});

  // Renderizar opciones según el tipo de respuesta
  const renderOpciones = (pregunta) => {
    // Usar código del tipo de respuesta (más confiable)
    const tipoRespuestaCodigo = pregunta.tipo_respuesta_codigo || pregunta.tipo_respuesta?.codigo || '';
    const tipoRespuestaNombre = pregunta.tipo_respuesta?.nombre || '';

    // Lista de Opciones personalizada
    if (tipoRespuestaCodigo === 'LISTA_OPCIONES' || tipoRespuestaNombre.includes('Lista')) {
      // Obtener opciones del formato { opciones: [...] } o array directo
      let opciones = [];
      if (pregunta.opciones_lista) {
        if (pregunta.opciones_lista.opciones) {
          opciones = pregunta.opciones_lista.opciones;
        } else if (Array.isArray(pregunta.opciones_lista)) {
          opciones = pregunta.opciones_lista;
        } else if (typeof pregunta.opciones_lista === 'string') {
          try {
            const parsed = JSON.parse(pregunta.opciones_lista);
            opciones = parsed.opciones || parsed;
          } catch (e) {
            opciones = [];
          }
        }
      }

      if (opciones.length > 0) {
        return (
          <RadioGroup
            value={respuestas[pregunta.id] || ''}
            onChange={(e) => handleRespuesta(pregunta.id, e.target.value, pregunta)}
          >
            {opciones.map((opcion, index) => (
              <FormControlLabel
                key={index}
                value={opcion}
                control={<Radio />}
                label={opcion}
              />
            ))}
          </RadioGroup>
        );
      }
    }

    // SI/NO (default para la mayoría)
    if (tipoRespuestaCodigo === 'SI_NO' || tipoRespuestaCodigo === 'BOOLEANO' || !tipoRespuestaCodigo) {
      return (
        <RadioGroup
          row
          value={respuestas[pregunta.id] || ''}
          onChange={(e) => handleRespuesta(pregunta.id, e.target.value, pregunta)}
          sx={{ gap: 1 }}
        >
          <FormControlLabel 
            value="SI" 
            control={<Radio size="medium" />} 
            label="Sí / OK"
            sx={{
              border: '1px solid',
              borderColor: respuestas[pregunta.id] === 'SI' ? 'success.main' : 'grey.300',
              borderRadius: 2,
              px: 2,
              py: 0.5,
              m: 0,
              bgcolor: respuestas[pregunta.id] === 'SI' ? 'success.lighter' : 'transparent',
              '&:hover': { bgcolor: 'action.hover' },
              minWidth: { xs: 100, sm: 120 },
            }}
          />
          <FormControlLabel 
            value="NO" 
            control={<Radio size="medium" />} 
            label="No / Falla"
            sx={{
              border: '1px solid',
              borderColor: respuestas[pregunta.id] === 'NO' ? 'error.main' : 'grey.300',
              borderRadius: 2,
              px: 2,
              py: 0.5,
              m: 0,
              bgcolor: respuestas[pregunta.id] === 'NO' ? 'error.lighter' : 'transparent',
              '&:hover': { bgcolor: 'action.hover' },
              minWidth: { xs: 100, sm: 120 },
            }}
          />
        </RadioGroup>
      );
    }

    // Bueno/Regular/Malo
    if (tipoRespuestaCodigo === 'BUENO_MALO' || tipoRespuestaCodigo === 'ESTADO') {
      return (
        <RadioGroup
          row
          value={respuestas[pregunta.id] || ''}
          onChange={(e) => handleRespuesta(pregunta.id, e.target.value, pregunta)}
        >
          <FormControlLabel value="BUENO" control={<Radio />} label="Bueno" />
          <FormControlLabel value="REGULAR" control={<Radio />} label="Regular" />
          <FormControlLabel value="MALO" control={<Radio />} label="Malo" />
        </RadioGroup>
      );
    }

    // Numérico
    if (tipoRespuestaCodigo === 'NUMERICO') {
      return (
        <TextField
          type="number"
          size="small"
          value={respuestas[pregunta.id] || ''}
          onChange={(e) => handleRespuesta(pregunta.id, e.target.value, pregunta)}
          placeholder="Ingresa el valor"
          sx={{ width: 200 }}
        />
      );
    }

    // Texto libre
    if (tipoRespuestaCodigo === 'TEXTO' || tipoRespuestaCodigo === 'TEXTO_LIBRE') {
      return (
        <TextField
          fullWidth
          size="small"
          value={respuestas[pregunta.id] || ''}
          onChange={(e) => handleRespuesta(pregunta.id, e.target.value, pregunta)}
          placeholder="Escribe tu respuesta"
          multiline
          rows={2}
        />
      );
    }

    // Por defecto SI/NO
    return (
      <RadioGroup
        row
        value={respuestas[pregunta.id] || ''}
        onChange={(e) => handleRespuesta(pregunta.id, e.target.value, pregunta)}
        sx={{ gap: 1 }}
      >
        <FormControlLabel 
          value="SI" 
          control={<Radio size="medium" />} 
          label="Sí / OK"
          sx={{
            border: '1px solid',
            borderColor: respuestas[pregunta.id] === 'SI' ? 'success.main' : 'grey.300',
            borderRadius: 2,
            px: 2,
            py: 0.5,
            m: 0,
            bgcolor: respuestas[pregunta.id] === 'SI' ? 'success.lighter' : 'transparent',
            '&:hover': { bgcolor: 'action.hover' },
            minWidth: { xs: 100, sm: 120 },
          }}
        />
        <FormControlLabel 
          value="NO" 
          control={<Radio size="medium" />} 
          label="No / Falla"
          sx={{
            border: '1px solid',
            borderColor: respuestas[pregunta.id] === 'NO' ? 'error.main' : 'grey.300',
            borderRadius: 2,
            px: 2,
            py: 0.5,
            m: 0,
            bgcolor: respuestas[pregunta.id] === 'NO' ? 'error.lighter' : 'transparent',
            '&:hover': { bgcolor: 'action.hover' },
            minWidth: { xs: 100, sm: 120 },
          }}
        />
      </RadioGroup>
    );
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Checklist color="primary" />
        <Typography variant="h6">Inspección del Vehículo</Typography>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Revisa cada componente del vehículo y responde según su estado actual
      </Typography>

      {preguntas.length === 0 ? (
        <Alert severity="info">
          No hay preguntas de vehículo configuradas.
        </Alert>
      ) : (
        Object.entries(preguntasAgrupadas).map(([grupo, preguntasGrupo]) => (
          <Box key={grupo} sx={{ mb: 4 }}>
            <Typography
              variant="subtitle1"
              fontWeight={600}
              sx={{
                backgroundColor: 'primary.light',
                color: 'primary.contrastText',
                px: 2,
                py: 1,
                borderRadius: 1,
                mb: 2,
              }}
            >
              {grupo}
            </Typography>

            {preguntasGrupo.map((pregunta, index) => (
              <Box key={pregunta.id}>
                <FormControl component="fieldset" fullWidth sx={{ my: 2 }}>
                  <FormLabel component="legend" sx={{ mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle2">
                        {pregunta.texto}
                      </Typography>
                      {pregunta.nivel_riesgo?.nombre === 'ALTO' && (
                        <Chip
                          size="small"
                          label="Crítico"
                          color="error"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      )}
                    </Box>
                  </FormLabel>
                  {renderOpciones(pregunta)}
                </FormControl>
                {index < preguntasGrupo.length - 1 && <Divider sx={{ opacity: 0.5 }} />}
              </Box>
            ))}
          </Box>
        ))
      )}
    </Box>
  );
};

export default PasoVehiculoPreguntas;

