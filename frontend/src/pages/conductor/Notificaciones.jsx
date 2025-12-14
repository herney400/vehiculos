import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Button,
  Divider,
  useTheme,
  useMediaQuery,
  Badge,
  Stack,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Info,
  Warning,
  Error as ErrorIcon,
  CheckCircle,
  MarkEmailRead,
  DoneAll,
  Circle,
} from '@mui/icons-material';
import {
  getMisNotificaciones,
  marcarLeida,
  marcarMultiplesLeidas,
  getContadorNoLeidas,
} from '../../api/notifications';

const Notificaciones = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notificaciones, setNotificaciones] = useState([]);
  const [contador, setContador] = useState(0);

  // Responsive
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const fetchData = async () => {
    try {
      setLoading(true);
      const [notifs, count] = await Promise.all([
        getMisNotificaciones(),
        getContadorNoLeidas(),
      ]);
      setNotificaciones(notifs);
      setContador(count.count || count.contador || 0);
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

  const handleMarcarLeida = async (id) => {
    try {
      await marcarLeida(id);
      // Actualizar localmente
      setNotificaciones(
        notificaciones.map((n) =>
          n.id === id ? { ...n, leida: true } : n
        )
      );
      setContador((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error al marcar como leída', err);
    }
  };

  const handleMarcarTodasLeidas = async () => {
    try {
      const noLeidasIds = notificaciones
        .filter((n) => !n.leida)
        .map((n) => n.id);

      if (noLeidasIds.length > 0) {
        await marcarMultiplesLeidas(noLeidasIds);
        setNotificaciones(
          notificaciones.map((n) => ({ ...n, leida: true }))
        );
        setContador(0);
      }
    } catch (err) {
      console.error('Error al marcar todas como leídas', err);
    }
  };

  const getTipoIcon = (tipo) => {
    const size = isMobile ? 'small' : 'medium';
    switch (tipo) {
      case 'INFO':
        return <Info color="info" fontSize={size} />;
      case 'ALERTA':
        return <Warning color="warning" fontSize={size} />;
      case 'ERROR':
        return <ErrorIcon color="error" fontSize={size} />;
      case 'EXITO':
        return <CheckCircle color="success" fontSize={size} />;
      default:
        return <NotificationsIcon color="primary" fontSize={size} />;
    }
  };

  const getPrioridadColor = (prioridad) => {
    switch (prioridad) {
      case 'ALTA':
        return 'error';
      case 'MEDIA':
        return 'warning';
      case 'BAJA':
        return 'default';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) {
      return 'Ahora';
    } else if (minutes < 60) {
      return `${minutes}m`;
    } else if (hours < 24) {
      return `${hours}h`;
    } else if (days < 7) {
      return `${days}d`;
    } else {
      return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
    }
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
      <Box 
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          mb: { xs: 2, sm: 3 },
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Badge badgeContent={contador} color="error" max={99}>
            <NotificationsIcon color="primary" sx={{ fontSize: { xs: 24, sm: 28 } }} />
          </Badge>
          <Typography variant={isMobile ? 'h6' : 'h5'} fontWeight={600}>
            Notificaciones
          </Typography>
        </Box>

        {contador > 0 && (
          isMobile ? (
            <IconButton
              onClick={handleMarcarTodasLeidas}
              color="primary"
              size="small"
              title="Marcar todas como leídas"
            >
              <DoneAll />
            </IconButton>
          ) : (
            <Button
              startIcon={<DoneAll />}
              onClick={handleMarcarTodasLeidas}
              size="small"
            >
              Marcar todas como leídas
            </Button>
          )
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Lista de notificaciones */}
      {notificaciones.length === 0 ? (
        <Card>
          <CardContent sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
            <NotificationsIcon sx={{ fontSize: { xs: 48, sm: 64 }, color: 'text.disabled', mb: 2 }} />
            <Typography color="text.secondary">
              No tienes notificaciones
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={isMobile ? 1 : 0}>
          {notificaciones.map((notificacion, index) => (
            isMobile ? (
              /* Card individual para móvil */
              <Card 
                key={notificacion.id}
                variant="outlined"
                sx={{
                  backgroundColor: notificacion.leida ? 'transparent' : 'action.hover',
                  borderLeft: notificacion.leida ? 'none' : '3px solid',
                  borderLeftColor: 'primary.main',
                }}
              >
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Box sx={{ display: 'flex', gap: 1.5 }}>
                    {/* Icono */}
                    <Box sx={{ pt: 0.5 }}>
                      {getTipoIcon(notificacion.tipo)}
                    </Box>
                    
                    {/* Contenido */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                        <Typography
                          variant="subtitle2"
                          fontWeight={notificacion.leida ? 400 : 600}
                          sx={{ 
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          }}
                        >
                          {notificacion.titulo}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          color="text.disabled"
                          sx={{ whiteSpace: 'nowrap' }}
                        >
                          {formatDate(notificacion.fecha_creacion)}
                        </Typography>
                      </Box>
                      
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ 
                          mt: 0.5,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {notificacion.mensaje}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                        <Chip
                          size="small"
                          label={notificacion.prioridad}
                          color={getPrioridadColor(notificacion.prioridad)}
                          sx={{ height: 20, fontSize: '0.65rem' }}
                        />
                        
                        {!notificacion.leida && (
                          <Button
                            size="small"
                            startIcon={<MarkEmailRead fontSize="small" />}
                            onClick={() => handleMarcarLeida(notificacion.id)}
                            sx={{ fontSize: '0.75rem', py: 0 }}
                          >
                            Leída
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ) : (
              /* Lista para desktop */
              <Card key={notificacion.id} sx={{ mb: index < notificaciones.length - 1 ? 0 : 0 }}>
                <Box>
                  <ListItem
                    sx={{
                      backgroundColor: notificacion.leida
                        ? 'transparent'
                        : 'action.hover',
                      py: 2,
                    }}
                    secondaryAction={
                      !notificacion.leida && (
                        <IconButton
                          edge="end"
                          onClick={() => handleMarcarLeida(notificacion.id)}
                          title="Marcar como leída"
                        >
                          <MarkEmailRead />
                        </IconButton>
                      )
                    }
                  >
                    <ListItemIcon>
                      {getTipoIcon(notificacion.tipo)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography
                            variant="subtitle2"
                            fontWeight={notificacion.leida ? 400 : 600}
                          >
                            {notificacion.titulo}
                          </Typography>
                          <Chip
                            size="small"
                            label={notificacion.prioridad}
                            color={getPrioridadColor(notificacion.prioridad)}
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.5 }}
                          >
                            {notificacion.mensaje}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.disabled"
                            sx={{ display: 'block', mt: 0.5 }}
                          >
                            {formatDate(notificacion.fecha_creacion)}
                          </Typography>
                        </>
                      }
                    />
                  </ListItem>
                  {index < notificaciones.length - 1 && <Divider />}
                </Box>
              </Card>
            )
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default Notificaciones;
