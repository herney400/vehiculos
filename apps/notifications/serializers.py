from rest_framework import serializers
from .models import Notificacion
from apps.users.serializers import UsuarioSerializer


class NotificacionSerializer(serializers.ModelSerializer):
    """
    Serializer completo para Notificaciones
    """
    usuario_detalle = UsuarioSerializer(source='usuario_destino', read_only=True)
    inspeccion_detalle = serializers.SerializerMethodField()
    reporte_salud_detalle = serializers.SerializerMethodField()
    
    class Meta:
        model = Notificacion
        fields = [
            'id', 'tipo', 'titulo', 'mensaje', 'prioridad',
            'usuario_destino', 'usuario_detalle', 'leida',
            'inspeccion_relacionada', 'inspeccion_detalle',
            'reporte_salud_relacionado', 'reporte_salud_detalle',
            'vehiculo_relacionado',
            'fecha_creacion', 'fecha_lectura'
        ]
        read_only_fields = ['fecha_creacion', 'fecha_lectura']
    
    def get_inspeccion_detalle(self, obj):
        """Retorna detalle básico de inspección si existe"""
        if obj.inspeccion_relacionada:
            return {
                'id': obj.inspeccion_relacionada.id,
                'vehiculo_placa': obj.inspeccion_relacionada.vehiculo.placa,
                'estado': obj.inspeccion_relacionada.estado_calculado,
                'fecha': obj.inspeccion_relacionada.fecha
            }
        return None
    
    def get_reporte_salud_detalle(self, obj):
        """Retorna detalle básico de reporte de salud si existe"""
        if obj.reporte_salud_relacionado:
            return {
                'id': obj.reporte_salud_relacionado.id,
                'conductor_nombre': obj.reporte_salud_relacionado.conductor.get_full_name(),
                'apto': obj.reporte_salud_relacionado.apto,
                'fecha': obj.reporte_salud_relacionado.fecha
            }
        return None


class NotificacionListSerializer(serializers.ModelSerializer):
    """
    Serializer simplificado para listar notificaciones
    """
    class Meta:
        model = Notificacion
        fields = [
            'id', 'tipo', 'titulo', 'mensaje', 'prioridad',
            'leida', 'fecha_creacion'
        ]


class NotificacionCreateSerializer(serializers.ModelSerializer):
    """
    Serializer para crear notificaciones manualmente
    """
    class Meta:
        model = Notificacion
        fields = [
            'tipo', 'titulo', 'mensaje', 'prioridad',
            'usuario_destino', 'inspeccion_relacionada',
            'reporte_salud_relacionado', 'vehiculo_relacionado'
        ]


class MarcarLeidaSerializer(serializers.Serializer):
    """
    Serializer para marcar notificaciones como leídas
    """
    notificacion_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        help_text="Lista de IDs de notificaciones a marcar como leídas"
    )
    marcar_todas = serializers.BooleanField(
        required=False,
        default=False,
        help_text="Si es True, marca todas las notificaciones del usuario como leídas"
    )
