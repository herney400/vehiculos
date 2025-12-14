from rest_framework import serializers
from .models import (
    TipoRespuesta, NivelRiesgo, GrupoTipo,
    Pregunta, ReporteSalud, InspeccionRealizada, Respuesta
)
from apps.users.serializers import UsuarioSerializer
from apps.fleet.serializers import VehiculoListSerializer


# ===== MAESTROS =====

class TipoRespuestaSerializer(serializers.ModelSerializer):
    """Serializer para Tipo de Respuesta"""
    class Meta:
        model = TipoRespuesta
        fields = ['id', 'codigo', 'nombre', 'descripcion', 'activo']


class NivelRiesgoSerializer(serializers.ModelSerializer):
    """Serializer para Nivel de Riesgo"""
    class Meta:
        model = NivelRiesgo
        fields = ['id', 'codigo', 'nombre', 'bloquea_operacion', 'descripcion', 'activo']


class GrupoTipoSerializer(serializers.ModelSerializer):
    """Serializer para Grupo/Tipo de pregunta"""
    class Meta:
        model = GrupoTipo
        fields = ['id', 'nombre', 'descripcion', 'orden', 'activo', 'fecha_creacion']


# ===== PREGUNTAS =====

class PreguntaSerializer(serializers.ModelSerializer):
    """Serializer completo para Preguntas"""
    tipo_respuesta_detalle = TipoRespuestaSerializer(source='tipo_respuesta', read_only=True)
    nivel_riesgo_detalle = NivelRiesgoSerializer(source='nivel_riesgo', read_only=True)
    grupo_tipo_detalle = GrupoTipoSerializer(source='grupo_tipo', read_only=True)
    
    class Meta:
        model = Pregunta
        fields = [
            'id', 'texto', 'ambito',
            'tipo_respuesta', 'tipo_respuesta_detalle',
            'nivel_riesgo', 'nivel_riesgo_detalle',
            'grupo_tipo', 'grupo_tipo_detalle',
            'respuesta_correcta_es_si', 'opciones_lista', 'orden', 'activa',
            'fecha_creacion', 'fecha_modificacion'
        ]
        read_only_fields = ['fecha_creacion', 'fecha_modificacion']
    
    def validate_opciones_lista(self, value):
        """Validar que opciones_lista sea válido cuando tipo_respuesta es LISTA_OPCIONES"""
        if value and not isinstance(value, dict):
            raise serializers.ValidationError("opciones_lista debe ser un objeto JSON válido")
        return value
    
    def validate(self, attrs):
        """Validar que opciones_lista exista si tipo_respuesta es LISTA_OPCIONES"""
        tipo_respuesta = attrs.get('tipo_respuesta')
        opciones_lista = attrs.get('opciones_lista')
        
        if tipo_respuesta and tipo_respuesta.codigo == 'LISTA_OPCIONES':
            if not opciones_lista or not opciones_lista.get('opciones'):
                raise serializers.ValidationError({
                    'opciones_lista': 'Debe proporcionar opciones cuando el tipo es LISTA_OPCIONES'
                })
        
        return attrs


class PreguntaListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listar preguntas"""
    tipo_respuesta_detalle = TipoRespuestaSerializer(source='tipo_respuesta', read_only=True)
    nivel_riesgo_detalle = NivelRiesgoSerializer(source='nivel_riesgo', read_only=True)
    grupo_tipo_detalle = GrupoTipoSerializer(source='grupo_tipo', read_only=True)
    
    class Meta:
        model = Pregunta
        fields = [
            'id', 'texto', 'ambito',
            'tipo_respuesta', 'tipo_respuesta_detalle',
            'nivel_riesgo', 'nivel_riesgo_detalle',
            'grupo_tipo', 'grupo_tipo_detalle',
            'respuesta_correcta_es_si', 'orden', 'activa',
            'fecha_creacion', 'fecha_modificacion'
        ]


class PreguntaConOpcionesSerializer(serializers.ModelSerializer):
    """Serializer para mostrar preguntas con opciones (para el conductor)"""
    tipo_respuesta_codigo = serializers.CharField(source='tipo_respuesta.codigo', read_only=True)
    nivel_riesgo_codigo = serializers.CharField(source='nivel_riesgo.codigo', read_only=True)
    bloquea_si_falla = serializers.BooleanField(source='nivel_riesgo.bloquea_operacion', read_only=True)
    
    class Meta:
        model = Pregunta
        fields = [
            'id', 'texto', 'ambito',
            'tipo_respuesta_codigo', 'nivel_riesgo_codigo',
            'bloquea_si_falla', 'respuesta_correcta_es_si',
            'opciones_lista', 'orden'
        ]


# ===== REPORTE DE SALUD =====

class ReporteSaludSerializer(serializers.ModelSerializer):
    """Serializer para Reporte de Salud"""
    conductor_detalle = UsuarioSerializer(source='conductor', read_only=True)
    
    class Meta:
        model = ReporteSalud
        fields = [
            'id', 'conductor', 'conductor_detalle',
            'apto', 'observaciones', 'fecha'
        ]
        read_only_fields = ['fecha']


class ReporteSaludCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear Reporte de Salud"""
    class Meta:
        model = ReporteSalud
        fields = ['conductor', 'apto', 'observaciones']
    
    def create(self, validated_data):
        """Si el conductor no está apto, se envía notificación (vía signal)"""
        return super().create(validated_data)


# ===== INSPECCIÓN =====

class RespuestaSerializer(serializers.ModelSerializer):
    """Serializer para Respuestas individuales"""
    pregunta_detalle = serializers.SerializerMethodField()
    respuesta_texto = serializers.CharField(source='valor_respuesta', read_only=True)
    
    class Meta:
        model = Respuesta
        fields = [
            'id', 'pregunta', 'pregunta_detalle',
            'valor_respuesta', 'respuesta_texto', 'fecha'
        ]
        read_only_fields = ['fecha']
    
    def get_pregunta_detalle(self, obj):
        """Devolver detalles completos de la pregunta"""
        if obj.pregunta:
            pregunta = obj.pregunta
            return {
                'id': pregunta.id,
                'texto': pregunta.texto,
                'ambito': pregunta.ambito,
                'respuesta_correcta_es_si': pregunta.respuesta_correcta_es_si,
                'nivel_riesgo_detalle': {
                    'id': pregunta.nivel_riesgo.id,
                    'codigo': pregunta.nivel_riesgo.codigo,
                    'nombre': pregunta.nivel_riesgo.nombre,
                } if pregunta.nivel_riesgo else None,
                'tipo_respuesta_detalle': {
                    'id': pregunta.tipo_respuesta.id,
                    'codigo': pregunta.tipo_respuesta.codigo,
                    'nombre': pregunta.tipo_respuesta.nombre,
                } if pregunta.tipo_respuesta else None,
            }
        return None


class RespuestaCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear respuestas"""
    class Meta:
        model = Respuesta
        fields = ['pregunta', 'valor_respuesta']


class InspeccionRealizadaSerializer(serializers.ModelSerializer):
    """Serializer completo para Inspección Realizada"""
    conductor_detalle = UsuarioSerializer(source='conductor', read_only=True)
    vehiculo_detalle = VehiculoListSerializer(source='vehiculo', read_only=True)
    reporte_salud_detalle = ReporteSaludSerializer(source='reporte_salud', read_only=True)
    respuestas = RespuestaSerializer(many=True, read_only=True)
    
    class Meta:
        model = InspeccionRealizada
        fields = [
            'id', 'conductor', 'conductor_detalle',
            'vehiculo', 'vehiculo_detalle',
            'reporte_salud', 'reporte_salud_detalle',
            'estado_calculado', 'observaciones_generales',
            'respuestas', 'fecha'
        ]
        read_only_fields = ['estado_calculado', 'fecha']


class InspeccionRealizadaListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listar inspecciones"""
    conductor_detalle = serializers.SerializerMethodField()
    vehiculo_detalle = serializers.SerializerMethodField()
    reporte_salud_detalle = serializers.SerializerMethodField()
    
    class Meta:
        model = InspeccionRealizada
        fields = [
            'id', 'conductor', 'conductor_detalle',
            'vehiculo', 'vehiculo_detalle',
            'reporte_salud', 'reporte_salud_detalle',
            'estado_calculado', 'fecha'
        ]
    
    def get_conductor_detalle(self, obj):
        """Devolver datos del conductor"""
        if obj.conductor:
            return {
                'id': obj.conductor.id,
                'username': obj.conductor.username,
                'first_name': obj.conductor.first_name,
                'last_name': obj.conductor.last_name,
                'email': obj.conductor.email,
            }
        return None
    
    def get_vehiculo_detalle(self, obj):
        """Devolver datos del vehículo"""
        if obj.vehiculo:
            return {
                'id': obj.vehiculo.id,
                'placa': obj.vehiculo.placa,
                'marca': obj.vehiculo.marca,
                'modelo': obj.vehiculo.modelo,
            }
        return None
    
    def get_reporte_salud_detalle(self, obj):
        """Devolver datos del reporte de salud"""
        if obj.reporte_salud:
            return {
                'id': obj.reporte_salud.id,
                'apto': obj.reporte_salud.apto,
                'observaciones': obj.reporte_salud.observaciones,
            }
        return None


class InspeccionRealizadaCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear Inspección con respuestas"""
    respuestas = RespuestaCreateSerializer(many=True)
    
    class Meta:
        model = InspeccionRealizada
        fields = [
            'conductor', 'vehiculo', 'reporte_salud',
            'observaciones_generales', 'respuestas'
        ]
    
    def validate(self, attrs):
        """Validar que el reporte de salud pertenece al conductor"""
        conductor = attrs.get('conductor')
        reporte_salud = attrs.get('reporte_salud')
        
        if reporte_salud and reporte_salud.conductor != conductor:
            raise serializers.ValidationError({
                'reporte_salud': 'El reporte de salud debe pertenecer al conductor'
            })
        
        # Validar que el conductor tenga el vehículo asignado
        vehiculo = attrs.get('vehiculo')
        if not vehiculo.asignaciones.filter(conductor=conductor, activo=True).exists():
            raise serializers.ValidationError({
                'vehiculo': 'El vehículo no está asignado a este conductor'
            })
        
        return attrs
    
    def create(self, validated_data):
        """Crear inspección con respuestas"""
        respuestas_data = validated_data.pop('respuestas')
        inspeccion = InspeccionRealizada.objects.create(**validated_data)
        
        # Crear respuestas asociadas
        for respuesta_data in respuestas_data:
            Respuesta.objects.create(
                inspeccion_realizada=inspeccion,
                **respuesta_data
            )
        
        return inspeccion


# ===== SERIALIZERS PARA FLUJOS ESPECÍFICOS =====

class IniciarInspeccionSerializer(serializers.Serializer):
    """Serializer para iniciar flujo de inspección"""
    conductor_id = serializers.IntegerField()
    vehiculo_id = serializers.IntegerField()


class CuestionarioSaludSerializer(serializers.Serializer):
    """Serializer para obtener cuestionario de salud"""
    preguntas = PreguntaConOpcionesSerializer(many=True, read_only=True)


class CuestionarioVehiculoSerializer(serializers.Serializer):
    """Serializer para obtener cuestionario de vehículo"""
    preguntas = PreguntaConOpcionesSerializer(many=True, read_only=True)
