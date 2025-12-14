from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from .models import Notificacion
from .serializers import (
    NotificacionSerializer, NotificacionListSerializer,
    NotificacionCreateSerializer, MarcarLeidaSerializer
)
from apps.users.permissions import IsAdmin


class NotificacionViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Notificaciones
    
    list: Listar notificaciones del usuario actual
    retrieve: Detalle de una notificación
    create: Crear notificación (Admin)
    update: Actualizar notificación
    destroy: Eliminar notificación
    """
    queryset = Notificacion.objects.select_related(
        'usuario', 'inspeccion_relacionada', 'reporte_salud_relacionado'
    ).all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        """Retorna serializer apropiado"""
        if self.action == 'create':
            return NotificacionCreateSerializer
        elif self.action == 'list':
            return NotificacionListSerializer
        return NotificacionSerializer
    
    def get_queryset(self):
        """
        Usuarios normales solo ven sus notificaciones
        Admins pueden ver todas
        """
        queryset = super().get_queryset()
        user = self.request.user
        
        if not user.es_admin:
            queryset = queryset.filter(usuario_destino=user)
        
        # Filtrar por leída
        leida = self.request.query_params.get('leida', None)
        if leida is not None:
            queryset = queryset.filter(leida=leida.lower() == 'true')
        
        # Filtrar por tipo
        tipo = self.request.query_params.get('tipo', None)
        if tipo:
            queryset = queryset.filter(tipo=tipo.upper())
        
        # Filtrar por prioridad
        prioridad = self.request.query_params.get('prioridad', None)
        if prioridad:
            queryset = queryset.filter(prioridad=prioridad.upper())
        
        return queryset.order_by('-fecha_creacion')
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def mis_notificaciones(self, request):
        """
        Obtener todas las notificaciones del usuario actual
        """
        notificaciones = Notificacion.objects.filter(
            usuario_destino=request.user
        ).order_by('-fecha_creacion')
        
        serializer = NotificacionListSerializer(notificaciones, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def no_leidas(self, request):
        """
        Obtener notificaciones no leídas del usuario actual
        """
        notificaciones = Notificacion.objects.filter(
            usuario_destino=request.user,
            leida=False
        ).order_by('-fecha_creacion')
        
        serializer = NotificacionListSerializer(notificaciones, many=True)
        
        return Response({
            'total': notificaciones.count(),
            'notificaciones': serializer.data
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def contador_no_leidas(self, request):
        """
        Obtener solo el contador de notificaciones no leídas
        (útil para badges en la UI)
        """
        contador = Notificacion.objects.filter(
            usuario_destino=request.user,
            leida=False
        ).count()
        
        return Response({'no_leidas': contador})
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def marcar_leida(self, request, pk=None):
        """
        Marcar una notificación como leída
        """
        notificacion = self.get_object()
        
        # Verificar que la notificación pertenece al usuario
        if notificacion.usuario_destino != request.user and not request.user.es_admin:
            return Response(
                {'error': 'No tienes permiso para modificar esta notificación'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if not notificacion.leida:
            notificacion.leida = True
            notificacion.fecha_lectura = timezone.now()
            notificacion.save(update_fields=['leida', 'fecha_lectura'])
        
        return Response(
            {'message': 'Notificación marcada como leída'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def marcar_no_leida(self, request, pk=None):
        """
        Marcar una notificación como no leída
        """
        notificacion = self.get_object()
        
        # Verificar que la notificación pertenece al usuario
        if notificacion.usuario_destino != request.user and not request.user.es_admin:
            return Response(
                {'error': 'No tienes permiso para modificar esta notificación'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if notificacion.leida:
            notificacion.leida = False
            notificacion.fecha_lectura = None
            notificacion.save(update_fields=['leida', 'fecha_lectura'])
        
        return Response(
            {'message': 'Notificación marcada como no leída'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def marcar_multiples_leidas(self, request):
        """
        Marcar múltiples notificaciones como leídas
        
        Requiere:
        {
            "notificacion_ids": [1, 2, 3],  # Opcional
            "marcar_todas": false  # Opcional, si es true marca todas las del usuario
        }
        """
        serializer = MarcarLeidaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        marcar_todas = serializer.validated_data.get('marcar_todas', False)
        notificacion_ids = serializer.validated_data.get('notificacion_ids', [])
        
        if marcar_todas:
            # Marcar todas las notificaciones del usuario
            actualizadas = Notificacion.objects.filter(
                usuario_destino=request.user,
                leida=False
            ).update(leida=True, fecha_lectura=timezone.now())
            
            return Response(
                {'message': f'{actualizadas} notificaciones marcadas como leídas'},
                status=status.HTTP_200_OK
            )
        
        elif notificacion_ids:
            # Marcar solo las especificadas
            actualizadas = Notificacion.objects.filter(
                id__in=notificacion_ids,
                usuario_destino=request.user,
                leida=False
            ).update(leida=True, fecha_lectura=timezone.now())
            
            return Response(
                {'message': f'{actualizadas} notificaciones marcadas como leídas'},
                status=status.HTTP_200_OK
            )
        
        else:
            return Response(
                {'error': 'Debe proporcionar notificacion_ids o marcar_todas=true'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def por_tipo(self, request):
        """
        Agrupar notificaciones del usuario por tipo
        """
        notificaciones = Notificacion.objects.filter(usuario_destino=request.user)
        
        tipos = {}
        for tipo_codigo, tipo_nombre in Notificacion.TIPO_CHOICES:
            count = notificaciones.filter(tipo=tipo_codigo).count()
            tipos[tipo_codigo] = {
                'nombre': tipo_nombre,
                'total': count,
                'no_leidas': notificaciones.filter(tipo=tipo_codigo, leida=False).count()
            }
        
        return Response(tipos)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsAdmin])
    def criticas_recientes(self, request):
        """
        Obtener notificaciones críticas recientes (últimas 24 horas)
        Solo para administradores
        """
        from django.utils import timezone
        from datetime import timedelta
        
        hace_24h = timezone.now() - timedelta(hours=24)
        
        notificaciones_criticas = Notificacion.objects.filter(
            prioridad=Notificacion.PRIORIDAD_ALTA,
            fecha_creacion__gte=hace_24h
        ).select_related('usuario', 'inspeccion_relacionada').order_by('-fecha_creacion')
        
        serializer = NotificacionSerializer(notificaciones_criticas, many=True)
        
        return Response({
            'total': notificaciones_criticas.count(),
            'notificaciones': serializer.data
        })
