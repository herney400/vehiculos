from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Q
from .models import (
    TipoRespuesta, NivelRiesgo, GrupoTipo,
    Pregunta, ReporteSalud, InspeccionRealizada, Respuesta
)
from .serializers import (
    TipoRespuestaSerializer, NivelRiesgoSerializer, GrupoTipoSerializer,
    PreguntaSerializer, PreguntaListSerializer, PreguntaConOpcionesSerializer,
    ReporteSaludSerializer, ReporteSaludCreateSerializer,
    InspeccionRealizadaSerializer, InspeccionRealizadaListSerializer,
    InspeccionRealizadaCreateSerializer, RespuestaSerializer
)
from apps.users.permissions import IsAdmin, IsAdminOrReadOnly, IsConductor
from apps.fleet.models import Vehiculo


# ===== MAESTROS =====

class TipoRespuestaViewSet(viewsets.ModelViewSet):
    """ViewSet para Tipos de Respuesta (maestro)"""
    queryset = TipoRespuesta.objects.all()
    serializer_class = TipoRespuestaSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]


class NivelRiesgoViewSet(viewsets.ModelViewSet):
    """ViewSet para Niveles de Riesgo (maestro)"""
    queryset = NivelRiesgo.objects.all()
    serializer_class = NivelRiesgoSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]


class GrupoTipoViewSet(viewsets.ModelViewSet):
    """ViewSet para Grupos/Tipos de preguntas (maestro)"""
    queryset = GrupoTipo.objects.all()
    serializer_class = GrupoTipoSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]


# ===== PREGUNTAS =====

class PreguntaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Preguntas
    
    list: Listar preguntas (Admin)
    retrieve: Detalle de pregunta
    create: Crear pregunta (Admin)
    update: Actualizar pregunta (Admin)
    destroy: Desactivar pregunta (Admin)
    """
    queryset = Pregunta.objects.select_related(
        'tipo_respuesta', 'nivel_riesgo', 'grupo_tipo'
    ).all()
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    
    def get_serializer_class(self):
        """Retorna serializer apropiado"""
        if self.action == 'list':
            return PreguntaListSerializer
        elif self.action in ['preguntas_salud', 'preguntas_vehiculo']:
            return PreguntaConOpcionesSerializer
        return PreguntaSerializer
    
    def get_queryset(self):
        """Filtrar preguntas"""
        queryset = super().get_queryset()
        
        # Filtrar por ámbito
        ambito = self.request.query_params.get('ambito', None)
        if ambito:
            queryset = queryset.filter(ambito=ambito.upper())
        
        # Filtrar por activa
        activa = self.request.query_params.get('activa', None)
        if activa is not None:
            queryset = queryset.filter(activa=activa.lower() == 'true')
        
        # Filtrar por grupo
        grupo_id = self.request.query_params.get('grupo_tipo', None)
        if grupo_id:
            queryset = queryset.filter(grupo_tipo_id=grupo_id)
        
        return queryset.order_by('orden')
    
    def destroy(self, request, *args, **kwargs):
        """Soft delete: Desactivar pregunta"""
        instance = self.get_object()
        instance.activa = False
        instance.save()
        return Response(
            {'message': 'Pregunta desactivada exitosamente'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def preguntas_salud(self, request):
        """
        Obtener todas las preguntas activas de salud ordenadas
        """
        preguntas = Pregunta.objects.filter(
            ambito=Pregunta.AMBITO_SALUD,
            activa=True
        ).select_related('tipo_respuesta', 'nivel_riesgo').order_by('orden')
        
        serializer = self.get_serializer(preguntas, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def preguntas_vehiculo(self, request):
        """
        Obtener todas las preguntas activas de vehículo ordenadas
        """
        preguntas = Pregunta.objects.filter(
            ambito=Pregunta.AMBITO_VEHICULO,
            activa=True
        ).select_related('tipo_respuesta', 'nivel_riesgo', 'grupo_tipo').order_by('orden')
        
        serializer = self.get_serializer(preguntas, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated, IsAdmin])
    def reordenar(self, request):
        """
        Reordenar preguntas
        
        Requiere: { "preguntas_orden": [{"id": 1, "orden": 1}, {"id": 2, "orden": 2}] }
        """
        preguntas_orden = request.data.get('preguntas_orden', [])
        
        if not preguntas_orden:
            return Response(
                {'error': 'Debe proporcionar preguntas_orden'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        for item in preguntas_orden:
            Pregunta.objects.filter(id=item['id']).update(orden=item['orden'])
        
        return Response(
            {'message': 'Preguntas reordenadas exitosamente'},
            status=status.HTTP_200_OK
        )


# ===== REPORTE DE SALUD =====

class ReporteSaludViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Reportes de Salud
    
    list: Listar reportes (Admin)
    retrieve: Detalle de reporte
    create: Crear reporte (Conductor)
    """
    queryset = ReporteSalud.objects.select_related('conductor', 'conductor__rol').all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        """Retorna serializer apropiado"""
        if self.action == 'create':
            return ReporteSaludCreateSerializer
        return ReporteSaludSerializer
    
    def get_queryset(self):
        """Filtrar reportes"""
        queryset = super().get_queryset()
        user = self.request.user
        
        # Conductores solo ven sus propios reportes
        if user.es_conductor:
            queryset = queryset.filter(conductor=user)
        
        # Filtrar por conductor
        conductor_id = self.request.query_params.get('conductor', None)
        if conductor_id:
            queryset = queryset.filter(conductor_id=conductor_id)
        
        # Filtrar por apto
        apto = self.request.query_params.get('apto', None)
        if apto is not None:
            queryset = queryset.filter(apto=apto.lower() == 'true')
        
        return queryset.order_by('-fecha')
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated, IsConductor])
    def mi_reporte(self, request):
        """
        Crear reporte de salud para el conductor actual
        
        Requiere: { "apto": true/false, "observaciones": "..." }
        """
        data = request.data.copy()
        data['conductor'] = request.user.id
        
        serializer = ReporteSaludCreateSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        reporte = serializer.save()
        
        return Response(
            ReporteSaludSerializer(reporte).data,
            status=status.HTTP_201_CREATED
        )


# ===== INSPECCIONES =====

class InspeccionRealizadaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Inspecciones Realizadas
    
    list: Listar inspecciones
    retrieve: Detalle de inspección con respuestas
    create: Crear inspección completa
    """
    queryset = InspeccionRealizada.objects.select_related(
        'conductor', 'vehiculo', 'reporte_salud'
    ).prefetch_related('respuestas', 'respuestas__pregunta').all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        """Retorna serializer apropiado"""
        if self.action == 'create':
            return InspeccionRealizadaCreateSerializer
        elif self.action == 'list':
            return InspeccionRealizadaListSerializer
        return InspeccionRealizadaSerializer
    
    def get_queryset(self):
        """Filtrar inspecciones"""
        queryset = super().get_queryset()
        user = self.request.user
        
        # Conductores solo ven sus propias inspecciones
        if user.es_conductor:
            queryset = queryset.filter(conductor=user)
        
        # Filtrar por conductor
        conductor_id = self.request.query_params.get('conductor', None)
        if conductor_id:
            queryset = queryset.filter(conductor_id=conductor_id)
        
        # Filtrar por vehículo
        vehiculo_id = self.request.query_params.get('vehiculo', None)
        if vehiculo_id:
            queryset = queryset.filter(vehiculo_id=vehiculo_id)
        
        # Filtrar por estado
        estado = self.request.query_params.get('estado_calculado', None)
        if estado:
            queryset = queryset.filter(estado_calculado=estado.upper())
        
        return queryset.order_by('-fecha')
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsConductor])
    def mis_inspecciones(self, request):
        """
        Obtener inspecciones del conductor actual
        """
        inspecciones = self.get_queryset().filter(conductor=request.user)
        serializer = InspeccionRealizadaListSerializer(inspecciones, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated, IsAdmin])
    def estadisticas(self, request):
        """
        Obtener estadísticas de inspecciones
        """
        stats = {
            'total_inspecciones': InspeccionRealizada.objects.count(),
            'aprobadas': InspeccionRealizada.objects.filter(
                estado_calculado=InspeccionRealizada.ESTADO_APROBADO
            ).count(),
            'fallas_criticas': InspeccionRealizada.objects.filter(
                estado_calculado=InspeccionRealizada.ESTADO_FALLA_CRITICA
            ).count(),
            'por_conductor': InspeccionRealizada.objects.values(
                'conductor__username', 'conductor__first_name', 'conductor__last_name'
            ).annotate(total=Count('id')),
            'por_vehiculo': InspeccionRealizada.objects.values(
                'vehiculo__placa'
            ).annotate(total=Count('id')),
        }
        return Response(stats)
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def respuestas_detalle(self, request, pk=None):
        """
        Obtener respuestas detalladas de una inspección
        """
        inspeccion = self.get_object()
        respuestas = inspeccion.respuestas.select_related('pregunta').all()
        serializer = RespuestaSerializer(respuestas, many=True)
        return Response(serializer.data)


# ===== FLUJO COMPLETO DE INSPECCIÓN =====

class InspeccionFlowViewSet(viewsets.ViewSet):
    """
    ViewSet especial para manejar el flujo completo de inspección
    desde la app móvil/web
    """
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def vehiculos(self, request):
        """
        Obtener vehículos asignados al conductor actual
        """
        from apps.fleet.serializers import VehiculoSerializer
        vehiculos = Vehiculo.objects.filter(
            asignaciones__conductor=request.user,
            asignaciones__activo=True
        ).distinct()
        
        serializer = VehiculoSerializer(vehiculos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], url_path='preguntas-salud')
    def preguntas_salud(self, request):
        """
        Obtener preguntas de salud activas
        """
        preguntas = Pregunta.objects.filter(
            ambito=Pregunta.AMBITO_SALUD,
            activa=True
        ).select_related('tipo_respuesta', 'nivel_riesgo').order_by('orden')
        
        serializer = PreguntaConOpcionesSerializer(preguntas, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], url_path='preguntas-vehiculo')
    def preguntas_vehiculo(self, request):
        """
        Obtener preguntas de vehículo activas
        """
        preguntas = Pregunta.objects.filter(
            ambito=Pregunta.AMBITO_VEHICULO,
            activa=True
        ).select_related('tipo_respuesta', 'nivel_riesgo', 'grupo_tipo').order_by('orden')
        
        serializer = PreguntaConOpcionesSerializer(preguntas, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def realizar(self, request):
        """
        Enviar inspección completa desde el frontend web
        SIEMPRE guarda el registro, incluso si el conductor no está apto
        
        Requiere:
        {
            "vehiculo_id": 1,
            "reporte_salud": {
                "apto": true,
                "observaciones": "...",
                "respuestas": [{"pregunta_id": 1, "valor": "SI"}]
            },
            "respuestas_vehiculo": [{"pregunta_id": 1, "valor": "SI"}],
            "observaciones_generales": "..."
        }
        """
        vehiculo_id = request.data.get('vehiculo_id')
        reporte_salud_data = request.data.get('reporte_salud', {})
        respuestas_vehiculo = request.data.get('respuestas_vehiculo', [])
        observaciones = request.data.get('observaciones_generales', '')
        
        # Validaciones
        if not vehiculo_id:
            return Response(
                {'error': 'Debe proporcionar vehiculo_id'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verificar vehículo asignado
        try:
            vehiculo = Vehiculo.objects.get(id=vehiculo_id)
            if not vehiculo.asignaciones.filter(conductor=request.user, activo=True).exists():
                return Response(
                    {'error': 'Este vehículo no está asignado a usted'},
                    status=status.HTTP_403_FORBIDDEN
                )
        except Vehiculo.DoesNotExist:
            return Response(
                {'error': 'Vehículo no encontrado'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Crear reporte de salud
        reporte = ReporteSalud.objects.create(
            conductor=request.user,
            apto=reporte_salud_data.get('apto', True),
            observaciones=reporte_salud_data.get('observaciones', '')
        )
        
        # Crear inspección (SIEMPRE se guarda)
        inspeccion = InspeccionRealizada.objects.create(
            conductor=request.user,
            vehiculo=vehiculo,
            reporte_salud=reporte,
            observaciones_generales=observaciones
        )
        
        # Determinar estado inicial basado en salud
        conductor_no_apto = not reporte.apto
        tiene_falla_critica = False
        
        # Crear respuestas del vehículo
        for resp in respuestas_vehiculo:
            pregunta_id = resp.get('pregunta_id')
            valor = resp.get('valor', '')
            
            if pregunta_id:
                respuesta = Respuesta.objects.create(
                    inspeccion_realizada=inspeccion,
                    pregunta_id=pregunta_id,
                    valor_respuesta=valor
                )
                # Verificar si es falla crítica
                if respuesta.es_falla_critica:
                    tiene_falla_critica = True
        
        # Actualizar estado según salud y fallas
        if conductor_no_apto or tiene_falla_critica:
            inspeccion.estado_calculado = InspeccionRealizada.ESTADO_NO_APROBADA
        else:
            inspeccion.estado_calculado = InspeccionRealizada.ESTADO_APROBADA
        inspeccion.save()
        
        # Determinar mensaje según el caso
        puede_operar = inspeccion.estado_calculado == InspeccionRealizada.ESTADO_APROBADA
        
        if conductor_no_apto:
            mensaje = 'Inspección registrada. No estás apto para conducir. Se ha notificado al administrador.'
        elif tiene_falla_critica:
            mensaje = 'Inspección registrada. El vehículo presenta fallas críticas. No puede operar.'
        else:
            mensaje = 'Inspección registrada exitosamente. Puede operar el vehículo.'
        
        return Response({
            'mensaje': mensaje,
            'inspeccion_id': inspeccion.id,
            'estado': inspeccion.estado_calculado,
            'conductor_apto': reporte.apto,
            'vehiculo_ok': not tiene_falla_critica,
            'puede_operar': puede_operar
        }, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['post'])
    def iniciar_inspeccion(self, request):
        """
        PASO 1: Iniciar flujo de inspección
        
        Requiere: { "vehiculo_id": 1 }
        Retorna: { "mensaje": "...", "vehiculo": {...}, "siguiente_paso": "reporte_salud" }
        """
        vehiculo_id = request.data.get('vehiculo_id')
        
        if not vehiculo_id:
            return Response(
                {'error': 'Debe proporcionar vehiculo_id'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            vehiculo = Vehiculo.objects.get(id=vehiculo_id)
        except Vehiculo.DoesNotExist:
            return Response(
                {'error': 'Vehículo no encontrado'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Verificar que el conductor tiene el vehículo asignado
        if not vehiculo.asignaciones.filter(conductor=request.user, activo=True).exists():
            return Response(
                {'error': 'Este vehículo no está asignado a usted'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return Response({
            'mensaje': 'Flujo de inspección iniciado',
            'vehiculo': {
                'id': vehiculo.id,
                'placa': vehiculo.placa,
                'marca': vehiculo.marca,
                'modelo': vehiculo.modelo
            },
            'siguiente_paso': 'reporte_salud'
        })
    
    @action(detail=False, methods=['post'])
    def enviar_reporte_salud(self, request):
        """
        PASO 2: Enviar reporte de salud
        
        Requiere: { "apto": true/false, "observaciones": "..." }
        Retorna: { "reporte_id": 1, "apto": true, "siguiente_paso": "preguntas_vehiculo" }
        """
        data = request.data.copy()
        data['conductor'] = request.user.id
        
        serializer = ReporteSaludCreateSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        reporte = serializer.save()
        
        if not reporte.apto:
            return Response({
                'reporte_id': reporte.id,
                'apto': False,
                'mensaje': 'No estás apto para conducir. Se ha notificado al administrador.',
                'siguiente_paso': None
            }, status=status.HTTP_200_OK)
        
        return Response({
            'reporte_id': reporte.id,
            'apto': True,
            'mensaje': 'Reporte de salud registrado exitosamente',
            'siguiente_paso': 'preguntas_vehiculo'
        }, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['get'])
    def obtener_preguntas_vehiculo(self, request):
        """
        PASO 3: Obtener preguntas de inspección de vehículo
        
        Retorna: Lista de preguntas activas de vehículo
        """
        preguntas = Pregunta.objects.filter(
            ambito=Pregunta.AMBITO_VEHICULO,
            activa=True
        ).select_related('tipo_respuesta', 'nivel_riesgo', 'grupo_tipo').order_by('orden')
        
        serializer = PreguntaConOpcionesSerializer(preguntas, many=True)
        return Response({
            'preguntas': serializer.data,
            'siguiente_paso': 'enviar_respuestas'
        })
    
    @action(detail=False, methods=['post'])
    def enviar_inspeccion_completa(self, request):
        """
        PASO 4: Enviar inspección completa con todas las respuestas
        
        Requiere:
        {
            "vehiculo_id": 1,
            "reporte_salud_id": 1,
            "observaciones_generales": "...",
            "respuestas": [
                {"pregunta_id": 1, "valor_respuesta": "SI"},
                {"pregunta_id": 2, "valor_respuesta": "NO"}
            ]
        }
        """
        vehiculo_id = request.data.get('vehiculo_id')
        reporte_salud_id = request.data.get('reporte_salud_id')
        respuestas_data = request.data.get('respuestas', [])
        observaciones = request.data.get('observaciones_generales', '')
        
        # Validaciones
        if not vehiculo_id or not reporte_salud_id:
            return Response(
                {'error': 'Debe proporcionar vehiculo_id y reporte_salud_id'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Formatear respuestas para el serializer
        respuestas_formateadas = [
            {'pregunta': r.get('pregunta_id'), 'valor_respuesta': r.get('valor_respuesta')}
            for r in respuestas_data
        ]
        
        data = {
            'conductor': request.user.id,
            'vehiculo': vehiculo_id,
            'reporte_salud': reporte_salud_id,
            'observaciones_generales': observaciones,
            'respuestas': respuestas_formateadas
        }
        
        serializer = InspeccionRealizadaCreateSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        inspeccion = serializer.save()
        
        # Retornar resultado completo
        resultado = InspeccionRealizadaSerializer(inspeccion)
        
        return Response({
            'mensaje': 'Inspección registrada exitosamente',
            'inspeccion': resultado.data,
            'estado': inspeccion.estado_calculado,
            'puede_operar': inspeccion.estado_calculado == InspeccionRealizada.ESTADO_APROBADO
        }, status=status.HTTP_201_CREATED)
