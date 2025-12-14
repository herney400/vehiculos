import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  People,
  DirectionsCar,
  Assignment,
  Warning,
  CheckCircle,
  TrendingUp,
} from '@mui/icons-material';
import { getUsers } from '../../api/users';
import { getVehiculos } from '../../api/fleet';
import { getInspecciones } from '../../api/inspections';

const StatCard = ({ title, value, subtitle, icon, color, trend }) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={600}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
              <TrendingUp sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
              <Typography variant="caption" color="success.main">
                {trend}
              </Typography>
            </Box>
          )}
        </Box>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: 2,
            backgroundColor: `${color}.light`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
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
  const [stats, setStats] = useState({
    totalUsuarios: 0,
    totalConductores: 0,
    totalVehiculos: 0,
    vehiculosActivos: 0,
    inspeccionesHoy: 0,
    inspeccionesTotales: 0,
    inspeccionesAprobadas: 0,
    inspeccionesRechazadas: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const [usuarios, vehiculos, inspecciones] = await Promise.all([
          getUsers(),
          getVehiculos(),
          getInspecciones(),
        ]);

        // Procesar datos
        const usuariosData = Array.isArray(usuarios) ? usuarios : usuarios.results || [];
        const vehiculosData = Array.isArray(vehiculos) ? vehiculos : vehiculos.results || [];
        const inspeccionesData = Array.isArray(inspecciones) ? inspecciones : inspecciones.results || [];

        const today = new Date().toISOString().split('T')[0];

        setStats({
          totalUsuarios: usuariosData.length,
          totalConductores: usuariosData.filter(u => u.rol?.nombre === 'CONDUCTOR').length,
          totalVehiculos: vehiculosData.length,
          vehiculosActivos: vehiculosData.filter(v => v.estado === 'ACTIVO').length,
          inspeccionesHoy: inspeccionesData.filter(i => i.fecha?.startsWith(today)).length,
          inspeccionesTotales: inspeccionesData.length,
          inspeccionesAprobadas: inspeccionesData.filter(i => i.estado_calculado === 'APROBADO').length,
          inspeccionesRechazadas: inspeccionesData.filter(i => i.estado_calculado === 'RECHAZADO').length,
        });
      } catch (err) {
        setError('Error al cargar las estadísticas');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Resumen general del sistema de inspecciones
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Estadísticas principales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Usuarios"
            value={stats.totalUsuarios}
            subtitle={`${stats.totalConductores} conductores`}
            icon={<People sx={{ fontSize: 28, color: 'primary.main' }} />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Vehículos"
            value={stats.totalVehiculos}
            subtitle={`${stats.vehiculosActivos} activos`}
            icon={<DirectionsCar sx={{ fontSize: 28, color: 'secondary.main' }} />}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Inspecciones Hoy"
            value={stats.inspeccionesHoy}
            subtitle={`${stats.inspeccionesTotales} totales`}
            icon={<Assignment sx={{ fontSize: 28, color: 'info.main' }} />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Aprobadas"
            value={stats.inspeccionesAprobadas}
            subtitle={`${stats.inspeccionesRechazadas} rechazadas`}
            icon={<CheckCircle sx={{ fontSize: 28, color: 'success.main' }} />}
            color="success"
          />
        </Grid>
      </Grid>

      {/* Más contenido del dashboard se puede agregar aquí */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Actividad Reciente
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Las gráficas y tablas de actividad se implementarán en la siguiente fase.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Alertas
              </Typography>
              {stats.inspeccionesRechazadas > 0 ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'warning.main' }}>
                  <Warning />
                  <Typography variant="body2">
                    {stats.inspeccionesRechazadas} inspecciones rechazadas
                  </Typography>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No hay alertas pendientes
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;









