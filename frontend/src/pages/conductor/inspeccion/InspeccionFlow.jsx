import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  useMediaQuery,
  useTheme,
  MobileStepper,
  LinearProgress,
} from '@mui/material';
import {
  DirectionsCar,
  HealthAndSafety,
  Checklist,
  Send,
  KeyboardArrowLeft,
  KeyboardArrowRight,
} from '@mui/icons-material';

// Componentes de cada paso (se crearán como archivos separados después)
import PasoVehiculo from './PasoVehiculo';
import PasoSalud from './PasoSalud';
import PasoVehiculoPreguntas from './PasoVehiculoPreguntas';
import PasoConfirmacion from './PasoConfirmacion';

import {
  getVehiculosParaInspeccion,
  getPreguntasSaludFlow,
  getPreguntasVehiculoFlow,
  enviarInspeccion,
} from '../../../api/inspections';

const steps = [
  { label: 'Vehículo', shortLabel: 'Vehículo', icon: <DirectionsCar /> },
  { label: 'Salud', shortLabel: 'Salud', icon: <HealthAndSafety /> },
  { label: 'Inspección', shortLabel: 'Inspección', icon: <Checklist /> },
  { label: 'Confirmar', shortLabel: 'Enviar', icon: <Send /> },
];

const InspeccionFlow = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Responsive
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Datos cargados del API
  const [vehiculos, setVehiculos] = useState([]);
  const [preguntasSalud, setPreguntasSalud] = useState([]);
  const [preguntasVehiculo, setPreguntasVehiculo] = useState([]);

  // Datos del formulario
  const [formData, setFormData] = useState({
    vehiculo_id: null,
    vehiculoSeleccionado: null,
    respuestas_salud: [],
    observaciones_salud: '',
    apto: true,
    respuestas_vehiculo: [],
    observaciones_generales: '',
  });

  // Advertencia por respuesta crítica (ya no bloquea, solo advierte)
  const [tieneAdvertencia, setTieneAdvertencia] = useState(false);
  const [mensajeAdvertencia, setMensajeAdvertencia] = useState('');

  const navigate = useNavigate();

  // Cargar datos iniciales
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [vehiculosData, saludData, vehiculoData] = await Promise.all([
          getVehiculosParaInspeccion(),
          getPreguntasSaludFlow(),
          getPreguntasVehiculoFlow(),
        ]);
        setVehiculos(vehiculosData);
        setPreguntasSalud(saludData);
        setPreguntasVehiculo(vehiculoData);
      } catch (err) {
        setError('Error al cargar los datos. Por favor, intenta de nuevo.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1);
    }
  };

  const handleAdvertencia = (mensaje) => {
    setTieneAdvertencia(true);
    setMensajeAdvertencia(mensaje);
  };

  const limpiarAdvertencia = () => {
    setTieneAdvertencia(false);
    setMensajeAdvertencia('');
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        vehiculo_id: formData.vehiculo_id,
        reporte_salud: {
          apto: formData.apto,
          observaciones: formData.observaciones_salud,
          respuestas: formData.respuestas_salud,
        },
        respuestas_vehiculo: formData.respuestas_vehiculo,
        observaciones_generales: formData.observaciones_generales,
      };

      await enviarInspeccion(payload);
      setSuccess(true);

      // Redirigir después de 2 segundos
      setTimeout(() => {
        navigate('/conductor');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar la inspección');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (success) {
    return (
      <Card>
        <CardContent sx={{ textAlign: 'center', py: { xs: 4, sm: 6 } }}>
          <Box
            sx={{
              width: { xs: 60, sm: 80 },
              height: { xs: 60, sm: 80 },
              borderRadius: '50%',
              backgroundColor: 'success.light',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3,
            }}
          >
            <Send sx={{ fontSize: { xs: 30, sm: 40 }, color: 'success.main' }} />
          </Box>
          <Typography variant={isMobile ? 'h6' : 'h5'} gutterBottom>
            ¡Inspección Enviada!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Tu inspección ha sido registrada exitosamente.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Redirigiendo al dashboard...
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <PasoVehiculo
            vehiculos={vehiculos}
            formData={formData}
            setFormData={setFormData}
          />
        );
      case 1:
        return (
          <PasoSalud
            preguntas={preguntasSalud}
            formData={formData}
            setFormData={setFormData}
            onAdvertencia={handleAdvertencia}
            limpiarAdvertencia={limpiarAdvertencia}
          />
        );
      case 2:
        return (
          <PasoVehiculoPreguntas
            preguntas={preguntasVehiculo}
            formData={formData}
            setFormData={setFormData}
            onAdvertencia={handleAdvertencia}
            limpiarAdvertencia={limpiarAdvertencia}
          />
        );
      case 3:
        return (
          <PasoConfirmacion
            formData={formData}
            setFormData={setFormData}
            preguntasSalud={preguntasSalud}
            preguntasVehiculo={preguntasVehiculo}
            tieneAdvertencia={tieneAdvertencia}
          />
        );
      default:
        return null;
    }
  };

  // Validar si se puede avanzar (ya no bloquea por advertencia, siempre puede avanzar si completó)
  const canProceed = () => {
    switch (activeStep) {
      case 0:
        return formData.vehiculo_id !== null;
      case 1:
        return formData.respuestas_salud.length === preguntasSalud.length;
      case 2:
        return formData.respuestas_vehiculo.length === preguntasVehiculo.length;
      case 3:
        return true;
      default:
        return false;
    }
  };

  // Progreso en porcentaje para móvil
  const progress = ((activeStep + 1) / steps.length) * 100;

  return (
    <Box>
      {/* Header con título y progreso */}
      <Box sx={{ mb: { xs: 2, sm: 3 } }}>
        <Typography variant={isMobile ? 'h6' : 'h5'} fontWeight={600} gutterBottom>
          Nueva Inspección
        </Typography>
        
        {/* Indicador de paso actual en móvil */}
        {isMobile && (
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="primary" fontWeight={600}>
                Paso {activeStep + 1} de {steps.length}: {steps[activeStep].label}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {Math.round(progress)}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
        )}
      </Box>

      {/* Stepper - Solo visible en desktop/tablet */}
      {!isMobile && (
        <Stepper activeStep={activeStep} sx={{ mb: 4 }} alternativeLabel>
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel
                StepIconProps={{
                  sx: { fontSize: 28 }
                }}
              >
                {step.label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      )}

      {/* Alertas */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {tieneAdvertencia && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="subtitle2" fontWeight={600}>
            ⚠️ Advertencia
          </Typography>
          <Typography variant="body2">
            {mensajeAdvertencia}
          </Typography>
          <Typography variant="caption" sx={{ mt: 0.5, display: 'block' }}>
            La inspección se guardará con estado NO APROBADA.
          </Typography>
        </Alert>
      )}

      {/* Contenido del paso */}
      <Card sx={{ mb: { xs: 2, sm: 3 } }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          {renderStep()}
        </CardContent>
      </Card>

      {/* Botones de navegación - Móvil */}
      {isMobile ? (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            onClick={handleBack}
            disabled={activeStep === 0 || submitting}
            startIcon={<KeyboardArrowLeft />}
            sx={{ 
              flex: 1, 
              py: 1.5,
              fontSize: '0.95rem',
            }}
          >
            Anterior
          </Button>

          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              color="success"
              onClick={handleSubmit}
              disabled={!canProceed() || submitting}
              sx={{ 
                flex: 1.5, 
                py: 1.5,
                fontSize: '0.95rem',
              }}
            >
              {submitting ? <CircularProgress size={24} color="inherit" /> : '✓ Enviar'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!canProceed()}
              endIcon={<KeyboardArrowRight />}
              sx={{ 
                flex: 1, 
                py: 1.5,
                fontSize: '0.95rem',
              }}
            >
              Siguiente
            </Button>
          )}
        </Box>
      ) : (
        /* Botones de navegación - Desktop */
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            onClick={handleBack}
            disabled={activeStep === 0 || submitting}
            size="large"
          >
            Anterior
          </Button>

          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={!canProceed() || submitting}
              size="large"
            >
              {submitting ? <CircularProgress size={24} /> : 'Enviar Inspección'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!canProceed()}
              size="large"
            >
              Siguiente
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
};

export default InspeccionFlow;
