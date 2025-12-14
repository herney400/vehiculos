from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import update_session_auth_hash
from .models import Rol, Usuario
from .serializers import (
    RolSerializer, UsuarioSerializer, UsuarioCreateSerializer,
    UsuarioUpdateSerializer, ChangePasswordSerializer, UsuarioPerfilSerializer
)
from .permissions import IsAdmin, IsAdminOrReadOnly


class RolViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para Roles (solo lectura)
    
    list: Listar todos los roles
    retrieve: Obtener detalle de un rol
    """
    queryset = Rol.objects.filter(activo=True)
    serializer_class = RolSerializer
    permission_classes = [IsAuthenticated]


class UsuarioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Usuarios
    
    list: Listar todos los usuarios (solo Admin)
    retrieve: Obtener detalle de un usuario
    create: Crear un nuevo usuario (solo Admin)
    update: Actualizar un usuario (solo Admin)
    partial_update: Actualizar parcialmente un usuario
    destroy: Desactivar un usuario (soft delete)
    """
    queryset = Usuario.objects.select_related('rol').all()
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get_serializer_class(self):
        """Retorna el serializer apropiado según la acción"""
        if self.action == 'create':
            return UsuarioCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return UsuarioUpdateSerializer
        elif self.action == 'perfil':
            return UsuarioPerfilSerializer
        return UsuarioSerializer
    
    def get_queryset(self):
        """Filtrar usuarios según parámetros"""
        queryset = super().get_queryset()
        
        # Filtrar por rol
        rol_codigo = self.request.query_params.get('rol', None)
        if rol_codigo:
            queryset = queryset.filter(rol__codigo=rol_codigo)
        
        # Filtrar por activo
        activo = self.request.query_params.get('activo', None)
        if activo is not None:
            queryset = queryset.filter(activo=activo.lower() == 'true')
        
        return queryset
    
    def destroy(self, request, *args, **kwargs):
        """
        Soft delete: Desactivar usuario en lugar de eliminarlo
        """
        instance = self.get_object()
        instance.activo = False
        instance.save()
        return Response(
            {'message': 'Usuario desactivado exitosamente'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get', 'put', 'patch'], permission_classes=[IsAuthenticated])
    def perfil(self, request):
        """
        Obtener o actualizar el perfil del usuario actual
        
        GET: Obtiene el perfil del usuario autenticado
        PUT/PATCH: Actualiza el perfil del usuario autenticado
        """
        if request.method == 'GET':
            serializer = self.get_serializer(request.user)
            return Response(serializer.data)
        
        # PUT o PATCH
        serializer = self.get_serializer(
            request.user,
            data=request.data,
            partial=request.method == 'PATCH'
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def cambiar_password(self, request):
        """
        Cambiar contraseña del usuario actual
        
        Requiere:
        - old_password: Contraseña actual
        - new_password: Nueva contraseña
        - new_password2: Confirmación de nueva contraseña
        """
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        
        # Verificar contraseña actual
        if not user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'old_password': 'Contraseña actual incorrecta'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Establecer nueva contraseña
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        # Actualizar sesión para no cerrar sesión
        update_session_auth_hash(request, user)
        
        return Response(
            {'message': 'Contraseña actualizada exitosamente'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsAdmin])
    def conductores(self, request):
        """
        Listar solo conductores activos
        """
        conductores = Usuario.objects.filter(
            rol__codigo='CONDUCTOR',
            activo=True
        ).select_related('rol')
        
        serializer = self.get_serializer(conductores, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsAdmin])
    def administradores(self, request):
        """
        Listar solo administradores activos
        """
        admins = Usuario.objects.filter(
            rol__codigo='ADMIN',
            activo=True
        ).select_related('rol')
        
        serializer = self.get_serializer(admins, many=True)
        return Response(serializer.data)
