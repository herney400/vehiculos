from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Propietario, Sector, Vehiculo, AsignacionVehiculo
from .serializers import (
    PropietarioSerializer, SectorSerializer, VehiculoSerializer, VehiculoListSerializer,
    AsignacionVehiculoSerializer, VehiculoConAsignacionesSerializer,
    MisVehiculosSerializer
)
from apps.users.permissions import IsAdmin, IsAdminOrReadOnly, IsConductor


class PropietarioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Propietarios
    
    list: Listar propietarios
    retrieve: Obtener detalle de un propietario
    create: Crear propietario (Admin)
    update: Actualizar propietario (Admin)
    destroy: Desactivar propietario (Admin)
    """
    queryset = Propietario.objects.all()
    serializer_class = PropietarioSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    
    def get_queryset(self):
        """Filtrar por activos y tipo si se requiere"""
        queryset = super().get_queryset()
        
        activo = self.request.query_params.get('activo', None)
        if activo is not None:
            queryset = queryset.filter(activo=activo.lower() == 'true')
        
        tipo = self.request.query_params.get('tipo', None)
        if tipo:
            queryset = queryset.filter(tipo=tipo.upper())
        
        return queryset
    
    def destroy(self, request, *args, **kwargs):
        """Soft delete: Desactivar en lugar de eliminar"""
        instance = self.get_object()
        instance.activo = False
        instance.save()
        return Response(
            {'message': 'Propietario desactivado exitosamente'},
            status=status.HTTP_200_OK
        )


class SectorViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Sectores
    
    list: Listar sectores
    retrieve: Obtener detalle de un sector
    create: Crear sector (Admin)
    update: Actualizar sector (Admin)
    destroy: Desactivar sector (Admin)
    """
    queryset = Sector.objects.all()
    serializer_class = SectorSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    
    def get_queryset(self):
        """Filtrar por activos si se requiere"""
        queryset = super().get_queryset()
        activo = self.request.query_params.get('activo', None)
        if activo is not None:
            queryset = queryset.filter(activo=activo.lower() == 'true')
        return queryset
    
    def destroy(self, request, *args, **kwargs):
        """Soft delete: Desactivar en lugar de eliminar"""
        instance = self.get_object()
        instance.activo = False
        instance.save()
        return Response(
            {'message': 'Sector desactivado exitosamente'},
            status=status.HTTP_200_OK
        )


class VehiculoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Vehículos
    
    list: Listar vehículos
    retrieve: Obtener detalle de un vehículo
    create: Crear vehículo (Admin)
    update: Actualizar vehículo (Admin)
    destroy: Desactivar vehículo (Admin)
    """
    queryset = Vehiculo.objects.select_related('sector', 'propietario').all()
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    
    def get_serializer_class(self):
        """Retorna serializer apropiado según la acción"""
        if self.action == 'list':
            return VehiculoListSerializer
        elif self.action == 'retrieve':
            return VehiculoConAsignacionesSerializer
        elif self.action == 'mis_vehiculos':
            return MisVehiculosSerializer
        return VehiculoSerializer
    
    def get_queryset(self):
        """Filtrar vehículos según parámetros"""
        queryset = super().get_queryset()
        
        # Filtrar por sector
        sector_id = self.request.query_params.get('sector', None)
        if sector_id:
            queryset = queryset.filter(sector_id=sector_id)
        
        # Filtrar por propietario
        propietario_id = self.request.query_params.get('propietario', None)
        if propietario_id:
            queryset = queryset.filter(propietario_id=propietario_id)
        
        # Filtrar por estado operativo
        estado = self.request.query_params.get('estado_operativo', None)
        if estado:
            queryset = queryset.filter(estado_operativo=estado.upper())
        
        # Filtrar por activo
        activo = self.request.query_params.get('activo', None)
        if activo is not None:
            queryset = queryset.filter(activo=activo.lower() == 'true')
        
        return queryset
    
    def destroy(self, request, *args, **kwargs):
        """Soft delete: Desactivar en lugar de eliminar"""
        instance = self.get_object()
        instance.activo = False
        instance.save()
        return Response(
            {'message': 'Vehículo desactivado exitosamente'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsConductor])
    def mis_vehiculos(self, request):
        """
        Obtener vehículos asignados al conductor actual
        """
        conductor = request.user
        vehiculos_ids = AsignacionVehiculo.objects.filter(
            conductor=conductor,
            activo=True
        ).values_list('vehiculo_id', flat=True)
        
        vehiculos = Vehiculo.objects.filter(
            id__in=vehiculos_ids,
            activo=True
        ).select_related('sector')
        
        serializer = self.get_serializer(vehiculos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsAdmin])
    def operativos(self, request):
        """
        Listar solo vehículos operativos
        """
        vehiculos = self.get_queryset().filter(
            estado_operativo=Vehiculo.ESTADO_OPERATIVO,
            activo=True
        )
        serializer = VehiculoListSerializer(vehiculos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsAdmin])
    def no_operativos(self, request):
        """
        Listar vehículos no operativos
        """
        vehiculos = self.get_queryset().filter(
            estado_operativo=Vehiculo.ESTADO_NO_OPERATIVO,
            activo=True
        )
        serializer = VehiculoListSerializer(vehiculos, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsAdmin])
    def cambiar_estado(self, request, pk=None):
        """
        Cambiar estado operativo de un vehículo manualmente
        
        Requiere: { "estado_operativo": "OPERATIVO" | "NO_OPERATIVO" }
        """
        vehiculo = self.get_object()
        nuevo_estado = request.data.get('estado_operativo')
        
        if nuevo_estado not in [Vehiculo.ESTADO_OPERATIVO, Vehiculo.ESTADO_NO_OPERATIVO]:
            return Response(
                {'error': 'Estado inválido. Debe ser OPERATIVO o NO_OPERATIVO'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        vehiculo.estado_operativo = nuevo_estado
        vehiculo.save(update_fields=['estado_operativo'])
        
        return Response(
            {
                'message': f'Estado cambiado a {nuevo_estado}',
                'estado_operativo': vehiculo.estado_operativo
            },
            status=status.HTTP_200_OK
        )


class AsignacionVehiculoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Asignaciones de Vehículos
    
    list: Listar asignaciones
    retrieve: Obtener detalle de asignación
    create: Crear asignación (Admin)
    update: Actualizar asignación (Admin)
    destroy: Eliminar asignación (Admin)
    """
    queryset = AsignacionVehiculo.objects.select_related(
        'conductor', 'conductor__rol', 'vehiculo', 'vehiculo__sector'
    ).all()
    serializer_class = AsignacionVehiculoSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get_queryset(self):
        """Filtrar asignaciones según parámetros"""
        queryset = super().get_queryset()
        
        # Filtrar por conductor
        conductor_id = self.request.query_params.get('conductor', None)
        if conductor_id:
            queryset = queryset.filter(conductor_id=conductor_id)
        
        # Filtrar por vehículo
        vehiculo_id = self.request.query_params.get('vehiculo', None)
        if vehiculo_id:
            queryset = queryset.filter(vehiculo_id=vehiculo_id)
        
        # Filtrar por activo
        activo = self.request.query_params.get('activo', None)
        if activo is not None:
            queryset = queryset.filter(activo=activo.lower() == 'true')
        
        return queryset
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated, IsAdmin])
    def asignar_masivo(self, request):
        """
        Asignar múltiples vehículos a un conductor
        
        Requiere:
        {
            "conductor_id": 1,
            "vehiculos_ids": [1, 2, 3],
            "observaciones": "Asignación masiva"
        }
        """
        conductor_id = request.data.get('conductor_id')
        vehiculos_ids = request.data.get('vehiculos_ids', [])
        observaciones = request.data.get('observaciones', '')
        
        if not conductor_id or not vehiculos_ids:
            return Response(
                {'error': 'Debe proporcionar conductor_id y vehiculos_ids'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        asignaciones_creadas = []
        errores = []
        
        for vehiculo_id in vehiculos_ids:
            try:
                asignacion = AsignacionVehiculo.objects.create(
                    conductor_id=conductor_id,
                    vehiculo_id=vehiculo_id,
                    observaciones=observaciones
                )
                asignaciones_creadas.append(asignacion.id)
            except Exception as e:
                errores.append(f'Vehículo {vehiculo_id}: {str(e)}')
        
        return Response({
            'message': f'{len(asignaciones_creadas)} asignaciones creadas',
            'asignaciones_ids': asignaciones_creadas,
            'errores': errores
        }, status=status.HTTP_201_CREATED)
