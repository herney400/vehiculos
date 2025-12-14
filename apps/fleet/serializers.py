from rest_framework import serializers
from .models import Propietario, Sector, Vehiculo, AsignacionVehiculo
from apps.users.serializers import UsuarioSerializer


class PropietarioSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Propietario
    """
    cantidad_vehiculos = serializers.ReadOnlyField()
    
    class Meta:
        model = Propietario
        fields = [
            'id', 'nombre', 'documento', 'tipo',
            'telefono', 'email', 'direccion',
            'cantidad_vehiculos', 'activo',
            'fecha_creacion', 'fecha_modificacion'
        ]
        read_only_fields = ['fecha_creacion', 'fecha_modificacion']


class SectorSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Sector
    """
    cantidad_vehiculos = serializers.ReadOnlyField()
    
    class Meta:
        model = Sector
        fields = [
            'id', 'nombre', 'descripcion', 'codigo',
            'cantidad_vehiculos', 'activo',
            'fecha_creacion', 'fecha_modificacion'
        ]
        read_only_fields = ['fecha_creacion', 'fecha_modificacion']


class VehiculoSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Vehiculo
    """
    sector_detalle = SectorSerializer(source='sector', read_only=True)
    propietario_detalle = PropietarioSerializer(source='propietario', read_only=True)
    es_operativo = serializers.ReadOnlyField()
    
    class Meta:
        model = Vehiculo
        fields = [
            'id', 'placa', 'marca', 'modelo', 'año', 'color', 'numero_interno',
            'sector', 'sector_detalle',
            'propietario', 'propietario_detalle',
            'estado_operativo', 'es_operativo',
            'kilometraje', 'observaciones', 'activo',
            'fecha_creacion', 'fecha_modificacion'
        ]
        read_only_fields = ['estado_operativo', 'fecha_creacion', 'fecha_modificacion']


class VehiculoListSerializer(serializers.ModelSerializer):
    """
    Serializer simplificado para listar vehículos
    """
    sector_detalle = SectorSerializer(source='sector', read_only=True)
    propietario_detalle = PropietarioSerializer(source='propietario', read_only=True)
    
    class Meta:
        model = Vehiculo
        fields = [
            'id', 'placa', 'marca', 'modelo', 'año', 'color', 'numero_interno',
            'sector', 'sector_detalle',
            'propietario', 'propietario_detalle',
            'estado_operativo', 'kilometraje',
            'observaciones', 'activo', 'fecha_creacion'
        ]


class AsignacionVehiculoSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo AsignacionVehiculo
    """
    conductor_detalle = UsuarioSerializer(source='conductor', read_only=True)
    vehiculo_detalle = VehiculoListSerializer(source='vehiculo', read_only=True)
    
    class Meta:
        model = AsignacionVehiculo
        fields = [
            'id', 'conductor', 'conductor_detalle',
            'vehiculo', 'vehiculo_detalle',
            'fecha_asignacion', 'activo', 'observaciones'
        ]
        read_only_fields = ['fecha_asignacion']
    
    def validate(self, attrs):
        """Validar que el usuario sea conductor"""
        conductor = attrs.get('conductor')
        if conductor and not conductor.es_conductor:
            raise serializers.ValidationError({
                'conductor': 'El usuario debe tener rol de Conductor'
            })
        return attrs
    
    def create(self, validated_data):
        """
        Crear asignación o reactivar si ya existe una inactiva.
        Si existe una activa, lanzar error.
        """
        conductor = validated_data.get('conductor')
        vehiculo = validated_data.get('vehiculo')
        
        # Verificar si ya existe una asignación activa
        existing_active = AsignacionVehiculo.objects.filter(
            conductor=conductor,
            vehiculo=vehiculo,
            activo=True
        ).first()
        
        if existing_active:
            raise serializers.ValidationError({
                'error': 'Este vehículo ya está asignado a este conductor'
            })
        
        # Verificar si existe una asignación inactiva - reactivarla
        existing_inactive = AsignacionVehiculo.objects.filter(
            conductor=conductor,
            vehiculo=vehiculo,
            activo=False
        ).first()
        
        if existing_inactive:
            existing_inactive.activo = True
            existing_inactive.observaciones = validated_data.get('observaciones', '')
            existing_inactive.save()
            return existing_inactive
        
        # Crear nueva asignación
        return super().create(validated_data)


class VehiculoConAsignacionesSerializer(serializers.ModelSerializer):
    """
    Serializer de vehículo con sus asignaciones
    """
    sector_detalle = SectorSerializer(source='sector', read_only=True)
    propietario_detalle = PropietarioSerializer(source='propietario', read_only=True)
    asignaciones = AsignacionVehiculoSerializer(many=True, read_only=True)
    conductores_asignados = serializers.SerializerMethodField()
    
    class Meta:
        model = Vehiculo
        fields = [
            'id', 'placa', 'marca', 'modelo', 'año', 'color', 'numero_interno',
            'sector', 'sector_detalle',
            'propietario', 'propietario_detalle',
            'estado_operativo',
            'kilometraje', 'observaciones', 'activo',
            'fecha_creacion', 'fecha_modificacion',
            'asignaciones', 'conductores_asignados'
        ]
    
    def get_conductores_asignados(self, obj):
        """Retorna lista de conductores asignados activos"""
        asignaciones_activas = obj.asignaciones.filter(activo=True).select_related('conductor')
        return [
            {
                'id': asig.conductor.id,
                'username': asig.conductor.username,
                'nombre_completo': asig.conductor.get_full_name()
            }
            for asig in asignaciones_activas
        ]


class MisVehiculosSerializer(serializers.ModelSerializer):
    """
    Serializer para vehículos asignados a un conductor
    """
    sector_nombre = serializers.CharField(source='sector.nombre', read_only=True)
    propietario_nombre = serializers.CharField(source='propietario.nombre', read_only=True)
    
    class Meta:
        model = Vehiculo
        fields = [
            'id', 'placa', 'marca', 'modelo', 'año', 'color',
            'sector_nombre', 'propietario_nombre',
            'estado_operativo', 'kilometraje'
        ]
