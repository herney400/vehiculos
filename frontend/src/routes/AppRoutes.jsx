import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

// Páginas de autenticación
import Login from '../pages/auth/Login';

// Páginas del Conductor
import ConductorLayout from '../pages/conductor/ConductorLayout';
import ConductorDashboard from '../pages/conductor/Dashboard';
import InspeccionFlow from '../pages/conductor/inspeccion/InspeccionFlow';
import HistorialInspecciones from '../pages/conductor/HistorialInspecciones';
import NotificacionesConductor from '../pages/conductor/Notificaciones';

// Páginas del Admin
import AdminLayout from '../pages/admin/AdminLayout';
import AdminDashboard from '../pages/admin/Dashboard';
import UsuariosPage from '../pages/admin/usuarios/UsuariosPage';
import VehiculosPage from '../pages/admin/vehiculos/VehiculosPage';
import SectoresPage from '../pages/admin/sectores/SectoresPage';
import PropietariosPage from '../pages/admin/propietarios/PropietariosPage';
import InspeccionesPage from '../pages/admin/inspecciones/InspeccionesPage';
import PreguntasPage from '../pages/admin/preguntas/PreguntasPage';
import MaestrosPage from '../pages/admin/maestros/MaestrosPage';
import ReportesSaludPage from '../pages/admin/reportes-salud/ReportesSaludPage';
import NotificacionesAdminPage from '../pages/admin/notificaciones/NotificacionesAdminPage';

// Componente para redirigir según el rol
const RoleBasedRedirect = () => {
  const { user, isAuthenticated, loading, getUserRole } = useAuth();

  if (loading) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const roleCode = getUserRole(); // Devuelve ADMIN o CONDUCTOR
  
  if (roleCode === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  } else if (roleCode === 'CONDUCTOR') {
    return <Navigate to="/conductor" replace />;
  }

  return <Navigate to="/login" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Ruta raíz - redirige según rol */}
      <Route path="/" element={<RoleBasedRedirect />} />

      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Rutas del Conductor */}
      <Route
        path="/conductor"
        element={
          <ProtectedRoute allowedRoles={['CONDUCTOR']}>
            <ConductorLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ConductorDashboard />} />
        <Route path="inspeccion" element={<InspeccionFlow />} />
        <Route path="historial" element={<HistorialInspecciones />} />
        <Route path="notificaciones" element={<NotificacionesConductor />} />
      </Route>

      {/* Rutas del Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="usuarios" element={<UsuariosPage />} />
        <Route path="vehiculos" element={<VehiculosPage />} />
        <Route path="sectores" element={<SectoresPage />} />
        <Route path="propietarios" element={<PropietariosPage />} />
        <Route path="inspecciones" element={<InspeccionesPage />} />
        <Route path="preguntas" element={<PreguntasPage />} />
        <Route path="maestros" element={<MaestrosPage />} />
        <Route path="reportes-salud" element={<ReportesSaludPage />} />
        <Route path="notificaciones" element={<NotificacionesAdminPage />} />
      </Route>

      {/* Ruta 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
