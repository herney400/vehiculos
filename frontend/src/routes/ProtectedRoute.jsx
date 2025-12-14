import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircularProgress, Box } from '@mui/material';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Si no está autenticado, redirigir al login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Si hay roles permitidos especificados, verificar
  if (allowedRoles.length > 0) {
    // El rol puede venir como rol_detalle o rol - usar codigo (ADMIN, CONDUCTOR)
    const rol = user?.rol_detalle || user?.rol;
    const userRoleCode = rol?.codigo;
    if (!allowedRoles.includes(userRoleCode)) {
      // Redirigir según el rol del usuario
      if (userRoleCode === 'ADMIN') {
        return <Navigate to="/admin" replace />;
      } else if (userRoleCode === 'CONDUCTOR') {
        return <Navigate to="/conductor" replace />;
      }
      // Si no tiene rol válido, al login
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;

