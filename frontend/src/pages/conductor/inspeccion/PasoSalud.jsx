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
} from '@mui/material';
import { HealthAndSafety } from '@mui/icons-material';

const PasoSalud = ({ preguntas, formData, setFormData, onAdvertencia, limpiarAdvertencia }) => {
  const [respuestas, setRespuestas] = useState({});

  // Inicializar respuestas desde formData si existen
  useEffect(() => {
    if (formData.respuestas_salud.length > 0) {
      const resp = {};
      formData.respuestas_salud.forEach((r) => {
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

    // Determinar si el conductor está apto
    let apto = true;
    let hayBloqueo = false;

    respuestasArray.forEach((resp) => {
      const preg = preguntas.find((p) => p.id === resp.pregunta_id);
      if (preg) {
        const tipoRespuesta = preg.tipo_respuesta_codigo || '';
        
        // Solo evaluar aptitud en preguntas de tipo SI/NO o booleano
        // Las preguntas de TEXTO_LIBRE, LISTA_OPCIONES, NUMERICO no afectan la aptitud
        if (tipoRespuesta === 'SI_NO' || tipoRespuesta === 'BOOLEANO' || tipoRespuesta === '') {
          // Verificar si la respuesta es incorrecta basándose en respuesta_correcta_es_si
          const respuestaEsSi = resp.valor === 'SI' || resp.valor === 'si' || resp.valor === 'true' || resp.valor === true;
          const respuestaCorrectaEsSi = preg.respuesta_correcta_es_si !== false; // default true
          
          // La respuesta es incorrecta si:
          // - respuesta_correcta_es_si = true y respondió NO
          // - respuesta_correcta_es_si = false y respondió SI
          const esRespuestaIncorrecta = (respuestaCorrectaEsSi && !respuestaEsSi) || 
                                         (!respuestaCorrectaEsSi && respuestaEsSi);
          
          // Verificar si bloquea
          const bloquea = preg.bloquea_si_falla || 
                         preg.nivel_riesgo_codigo === 'ALTO' ||
                         preg.nivel_riesgo?.bloquea_operacion;

          if (esRespuestaIncorrecta && bloquea) {
            apto = false;
            hayBloqueo = true;
          }
        }
        // Para otros tipos de respuesta (TEXTO_LIBRE, LISTA_OPCIONES, etc.), 
        // simplemente se guarda la respuesta sin afectar la aptitud
      }
    });

    setFormData({
      ...formData,
      respuestas_salud: respuestasArray,
      apto: apto,
    });

    // Mostrar advertencia si hay problema, pero permitir continuar
    if (hayBloqueo) {
      onAdvertencia(
        'Has indicado una condición de salud que no te permite operar el vehículo. ' +
        'La inspección se guardará pero quedarás marcado como NO APTO.'
      );
    } else {
      limpiarAdvertencia();
    }
  };

  const handleObservaciones = (e) => {
    setFormData({
      ...formData,
      observaciones_salud: e.target.value,
    });
  };

  // Renderizar opciones según el tipo de respuesta
  const renderOpciones = (pregunta) => {
    // Usar código del tipo de respuesta
    const tipoRespuestaCodigo = pregunta.tipo_respuesta_codigo || pregunta.tipo_respuesta?.codigo || '';

    // Texto Libre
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

    // Lista de Opciones
    if (tipoRespuestaCodigo === 'LISTA_OPCIONES') {
      let opciones = [];
      if (pregunta.opciones_lista) {
        if (pregunta.opciones_lista.opciones) {
          opciones = pregunta.opciones_lista.opciones;
        } else if (Array.isArray(pregunta.opciones_lista)) {
          opciones = pregunta.opciones_lista;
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

    // SI/NO (default)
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
          label="Sí"
          sx={{
            border: '1px solid',
            borderColor: respuestas[pregunta.id] === 'SI' ? 'primary.main' : 'grey.300',
            borderRadius: 2,
            px: 2,
            py: 0.5,
            m: 0,
            bgcolor: respuestas[pregunta.id] === 'SI' ? 'primary.lighter' : 'transparent',
            '&:hover': { bgcolor: 'action.hover' },
            minWidth: { xs: 80, sm: 100 },
          }}
        />
        <FormControlLabel 
          value="NO" 
          control={<Radio size="medium" />} 
          label="No"
          sx={{
            border: '1px solid',
            borderColor: respuestas[pregunta.id] === 'NO' ? 'primary.main' : 'grey.300',
            borderRadius: 2,
            px: 2,
            py: 0.5,
            m: 0,
            bgcolor: respuestas[pregunta.id] === 'NO' ? 'primary.lighter' : 'transparent',
            '&:hover': { bgcolor: 'action.hover' },
            minWidth: { xs: 80, sm: 100 },
          }}
        />
      </RadioGroup>
    );
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <HealthAndSafety color="primary" />
        <Typography variant="h6">Reporte de Salud</Typography>
      </Box>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Responde las siguientes preguntas sobre tu estado de salud antes de operar el vehículo
      </Typography>

      {preguntas.length === 0 ? (
        <Alert severity="info">
          No hay preguntas de salud configuradas.
        </Alert>
      ) : (
        <Box>
          {preguntas.map((pregunta, index) => (
            <Box key={pregunta.id}>
              <FormControl component="fieldset" fullWidth sx={{ my: 2 }}>
                <FormLabel component="legend" sx={{ mb: 1 }}>
                  <Typography variant="subtitle1">
                    {index + 1}. {pregunta.texto}
                    {pregunta.nivel_riesgo?.nombre === 'ALTO' && (
                      <Typography
                        component="span"
                        variant="caption"
                        sx={{ ml: 1, color: 'error.main' }}
                      >
                        (Crítica)
                      </Typography>
                    )}
                  </Typography>
                </FormLabel>
                {renderOpciones(pregunta)}
              </FormControl>
              {index < preguntas.length - 1 && <Divider />}
            </Box>
          ))}
        </Box>
      )}

      {/* Observaciones */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="subtitle2" gutterBottom>
          Observaciones adicionales (opcional)
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={3}
          placeholder="Escribe cualquier observación adicional sobre tu estado de salud..."
          value={formData.observaciones_salud}
          onChange={handleObservaciones}
        />
      </Box>
    </Box>
  );
};

export default PasoSalud;

