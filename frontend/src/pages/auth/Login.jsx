import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  DirectionsCar,
} from '@mui/icons-material';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Si ya está autenticado, redirigir según rol
  useEffect(() => {
    if (isAuthenticated && user) {
      const rol = user?.rol_detalle || user?.rol;
      // Usar codigo primero (ADMIN, CONDUCTOR) ya que nombre puede ser "Administrador"
      const roleCode = rol?.codigo || rol?.nombre;
      console.log('Usuario autenticado, rol:', roleCode);
      if (roleCode === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (roleCode === 'CONDUCTOR') {
        navigate('/conductor', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Intentando login...');
      const profile = await login(username, password);
      console.log('Login exitoso, perfil:', profile);
      
      // Redirigir según el rol - usar codigo (ADMIN, CONDUCTOR)
      const rol = profile?.rol_detalle || profile?.rol;
      const roleCode = rol?.codigo || rol?.nombre;
      const from = location.state?.from?.pathname;

      console.log('Rol detectado (codigo):', roleCode);

      // Determinar ruta destino basada en el rol
      let destino = '/';
      
      if (roleCode === 'ADMIN') {
        // Si hay un from válido para admin, usarlo; sino ir a /admin
        if (from && from.startsWith('/admin')) {
          destino = from;
        } else {
          destino = '/admin';
        }
      } else if (roleCode === 'CONDUCTOR') {
        // Si hay un from válido para conductor, usarlo; sino ir a /conductor
        if (from && from.startsWith('/conductor')) {
          destino = from;
        } else {
          destino = '/conductor';
        }
      }

      console.log('Redirigiendo a:', destino);
      navigate(destino, { replace: true });
    } catch (err) {
      console.error('Error en login:', err);
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1565c0 0%, #0d47a1 50%, #002171 100%)',
        padding: 2,
      }}
    >
      <Card
        sx={{
          maxWidth: 420,
          width: '100%',
          borderRadius: 3,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Logo/Header */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mb: 4,
            }}
          >
            <Box
              sx={{
                width: 70,
                height: 70,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
                boxShadow: '0 4px 14px rgba(21, 101, 192, 0.4)',
              }}
            >
              <DirectionsCar sx={{ fontSize: 36, color: 'white' }} />
            </Box>
            <Typography variant="h5" fontWeight={600} color="primary">
              Sistema de Inspecciones
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Ingresa tus credenciales para continuar
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Usuario"
              variant="outlined"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              sx={{ mb: 2 }}
              autoFocus
              autoComplete="username"
            />

            <TextField
              fullWidth
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              sx={{ mb: 3 }}
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading || !username || !password}
              sx={{
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'Iniciar Sesión'
              )}
            </Button>
          </form>

          {/* Footer */}
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: 'block',
              textAlign: 'center',
              mt: 3,
            }}
          >
            Sistema de Inspección Vehicular © 2024
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;

