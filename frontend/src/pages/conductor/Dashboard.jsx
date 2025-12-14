import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  useTheme,
  useMediaQuery,
  Stack,
  Chip,
} from '@mui/material';
import {
  DirectionsCar,
  PlaylistAddCheck,
  CheckCircle,
  Warning,
  ArrowForward,
} from '@mui/icons-material';
import { getMisVehiculos } from '../../api/fleet';
import { getMisInspecciones } from '../../api/inspections';

const StatCard = ({ title, value, icon, color, onClick, isMobile }) => (
  <Card
    sx={{
      cursor: onClick ? 'pointer' : 'default',
      transition: 'transform 0.2s, box-shadow 0.2s',
      height: '100%',
      '&:hover': onClick ? {
        transform: 'translateY(-4px)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
      } : {},
    }}
    onClick={onClick}
  >
    <CardContent sx={{ p: isMobile ? 1.5 : 2 }}>
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        gap: 1,
      }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography 
            variant="body2" 
            color="text.secondary" 
            sx={{ 
              fontSize: isMobile ? '0.7rem' : '0.875rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {title}
          </Typography>
          <Typography 
            variant={isMobile ? 'h5' : 'h4'} 
            fontWeight={600}
          >
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            width: isMobile ? 40 : 56,
            height: isMobile ? 40 : 56,
            borderRadius: 2,
            backgroundColor: `${color}.light`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [vehiculos, setVehiculos] = useState([]);
  const [inspecciones, setInspecciones] = useState([]);

  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Responsive
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [vehiculosData, inspeccionesData] = await Promise.all([
          getMisVehiculos(),
          getMisInspecciones(),
        ]);
        setVehiculos(vehiculosData);
        setInspecciones(inspeccionesData);
      } catch (err) {
        setError('Error al cargar los datos');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calcular estadísticas
  const totalVehiculos = vehiculos.length;
  const inspeccionesHoy = inspecciones.filter((i) => {
    const today = new Date().toISOString().split('T')[0];
    return i.fecha?.startsWith(today);
  }).length;
  const inspeccionesAprobadas = inspecciones.filter(
    (i) => i.estado_calculado === 'APROBADA' || i.estado_calculado === 'APROBADO'
  ).length;
  const vehiculosConProblemas = vehiculos.filter(
    (v) => v.estado_operativo === 'NO_OPERATIVO' || v.estado_operativo === 'MANTENIMIENTO'
  ).length;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Saludo */}
      <Box sx={{ mb: { xs: 2, sm: 4 } }}>
        <Typography 
          variant={isMobile ? 'h5' : 'h4'} 
          fontWeight={600} 
          gutterBottom
        >
          ¡Hola, {user?.first_name || user?.username}!
        </Typography>
        {!isMobile && (
          <Typography variant="body1" color="text.secondary">
            Bienvenido al sistema de inspecciones vehiculares
          </Typography>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Acción principal - Prominente en móvil */}
      <Card 
        sx={{ 
          mb: { xs: 2, sm: 4 },
          background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
          color: 'white',
        }}
      >
        <CardContent sx={{ 
          textAlign: 'center', 
          py: { xs: 3, sm: 4 },
          px: { xs: 2, sm: 3 },
        }}>
          <PlaylistAddCheck sx={{ 
            fontSize: { xs: 48, sm: 64 }, 
            mb: { xs: 1, sm: 2 },
            opacity: 0.9,
          }} />
          <Typography 
            variant={isMobile ? 'h6' : 'h5'} 
            gutterBottom
            fontWeight={600}
          >
            {isMobile ? '¿Listo para inspeccionar?' : '¿Listo para comenzar tu inspección?'}
          </Typography>
          {!isMobile && (
            <Typography variant="body2" sx={{ mb: 3, opacity: 0.9 }}>
              Realiza la inspección diaria de tu vehículo antes de iniciar tu jornada
            </Typography>
          )}
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/conductor/inspeccion')}
            disabled={totalVehiculos === 0}
            endIcon={<ArrowForward />}
            sx={{ 
              px: { xs: 3, sm: 4 }, 
              py: 1.5,
              mt: isMobile ? 1 : 0,
              bgcolor: 'white',
              color: 'primary.main',
              fontWeight: 600,
              '&:hover': {
                bgcolor: 'grey.100',
              },
              '&.Mui-disabled': {
                bgcolor: 'rgba(255,255,255,0.5)',
              },
            }}
          >
            Iniciar Inspección
          </Button>
          {totalVehiculos === 0 && (
            <Typography 
              variant="caption" 
              display="block" 
              sx={{ mt: 2, opacity: 0.9 }}
            >
              No tienes vehículos asignados. Contacta al administrador.
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Estadísticas - Grid 2x2 en móvil */}
      <Grid container spacing={isMobile ? 1.5 : 3} sx={{ mb: { xs: 2, sm: 4 } }}>
        <Grid item xs={6} sm={6} md={3}>
          <StatCard
            title="Vehículos"
            value={totalVehiculos}
            icon={<DirectionsCar sx={{ fontSize: isMobile ? 20 : 28, color: 'primary.main' }} />}
            color="primary"
            isMobile={isMobile}
          />
        </Grid>
        <Grid item xs={6} sm={6} md={3}>
          <StatCard
            title="Hoy"
            value={inspeccionesHoy}
            icon={<PlaylistAddCheck sx={{ fontSize: isMobile ? 20 : 28, color: 'secondary.main' }} />}
            color="secondary"
            isMobile={isMobile}
          />
        </Grid>
        <Grid item xs={6} sm={6} md={3}>
          <StatCard
            title="Aprobadas"
            value={inspeccionesAprobadas}
            icon={<CheckCircle sx={{ fontSize: isMobile ? 20 : 28, color: 'success.main' }} />}
            color="success"
            isMobile={isMobile}
          />
        </Grid>
        <Grid item xs={6} sm={6} md={3}>
          <StatCard
            title="Problemas"
            value={vehiculosConProblemas}
            icon={<Warning sx={{ fontSize: isMobile ? 20 : 28, color: 'warning.main' }} />}
            color="warning"
            isMobile={isMobile}
          />
        </Grid>
      </Grid>

      {/* Vehículos asignados */}
      <Typography variant={isMobile ? 'subtitle1' : 'h6'} gutterBottom fontWeight={600}>
        Mis Vehículos
      </Typography>
      
      {vehiculos.length === 0 ? (
        <Alert severity="info" sx={{ mt: 1 }}>
          No tienes vehículos asignados actualmente.
        </Alert>
      ) : isMobile ? (
        /* Vista compacta para móvil */
        <Stack spacing={1}>
          {vehiculos.map((vehiculo) => (
            <Card key={vehiculo.id} variant="outlined">
              <CardContent sx={{ py: 1.5, px: 2, '&:last-child': { pb: 1.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <DirectionsCar
                      sx={{
                        fontSize: 28,
                        color: vehiculo.estado_operativo === 'OPERATIVO'
                          ? 'success.main'
                          : 'warning.main',
                      }}
                    />
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {vehiculo.placa}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {vehiculo.marca} {vehiculo.modelo}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip
                    size="small"
                    label={vehiculo.estado_operativo === 'OPERATIVO' ? 'OK' : 'N/D'}
                    color={vehiculo.estado_operativo === 'OPERATIVO' ? 'success' : 'warning'}
                    sx={{ minWidth: 40 }}
                  />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : (
        /* Vista grid para desktop */
        <Grid container spacing={2}>
          {vehiculos.map((vehiculo) => (
            <Grid item xs={12} sm={6} md={4} key={vehiculo.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <DirectionsCar
                      sx={{
                        fontSize: 40,
                        color: vehiculo.estado_operativo === 'OPERATIVO'
                          ? 'success.main'
                          : 'warning.main',
                      }}
                    />
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {vehiculo.placa}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {vehiculo.marca} {vehiculo.modelo}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: vehiculo.estado_operativo === 'OPERATIVO'
                            ? 'success.main'
                            : 'warning.main',
                          fontWeight: 500,
                        }}
                      >
                        {vehiculo.estado_operativo || 'Sin estado'}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Dashboard;

