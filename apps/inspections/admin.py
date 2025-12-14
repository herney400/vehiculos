from django.contrib import admin
from .models import (
    TipoRespuesta, NivelRiesgo, GrupoTipo, 
    Pregunta, ReporteSalud, InspeccionRealizada, Respuesta
)


@admin.register(TipoRespuesta)
class TipoRespuestaAdmin(admin.ModelAdmin):
    """
    Administración de Tipos de Respuesta
    """
    list_display = ('codigo', 'nombre', 'requiere_opciones', 'activo', 'fecha_creacion')
    list_filter = ('activo', 'requiere_opciones')
    search_fields = ('codigo', 'nombre', 'descripcion')
    readonly_fields = ('fecha_creacion', 'fecha_modificacion')
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('codigo', 'nombre', 'descripcion')
        }),
        ('Configuración', {
            'fields': ('requiere_opciones', 'activo')
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )


@admin.register(NivelRiesgo)
class NivelRiesgoAdmin(admin.ModelAdmin):
    """
    Administración de Niveles de Riesgo
    """
    list_display = ('codigo', 'nombre', 'bloquea_operacion', 'color', 'orden', 'activo')
    list_filter = ('activo', 'bloquea_operacion')
    search_fields = ('codigo', 'nombre', 'descripcion')
    readonly_fields = ('fecha_creacion', 'fecha_modificacion')
    ordering = ('orden', 'nombre')
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('codigo', 'nombre', 'descripcion')
        }),
        ('Configuración', {
            'fields': ('bloquea_operacion', 'color', 'orden')
        }),
        ('Estado', {
            'fields': ('activo',)
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )


@admin.register(GrupoTipo)
class GrupoTipoAdmin(admin.ModelAdmin):
    """
    Administración de Grupos de Tipo
    """
    list_display = ('nombre', 'cantidad_preguntas', 'orden', 'activo', 'fecha_creacion')
    list_filter = ('activo',)
    search_fields = ('nombre', 'descripcion')
    readonly_fields = ('fecha_creacion', 'fecha_modificacion')
    ordering = ('orden', 'nombre')
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('nombre', 'descripcion', 'orden')
        }),
        ('Estado', {
            'fields': ('activo',)
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )
    
    def cantidad_preguntas(self, obj):
        """Muestra la cantidad de preguntas activas en el grupo"""
        return obj.cantidad_preguntas
    cantidad_preguntas.short_description = 'Preguntas Activas'


@admin.register(Pregunta)
class PreguntaAdmin(admin.ModelAdmin):
    """
    Administración de Preguntas
    """
    list_display = (
        'texto_corto',
        'ambito',
        'grupo_tipo',
        'tipo_respuesta',
        'nivel_riesgo',
        'respuesta_correcta_es_si',
        'orden',
        'obligatoria',
        'activa'
    )
    list_filter = (
        'ambito',
        'tipo_respuesta',
        'nivel_riesgo',
        'grupo_tipo',
        'activa',
        'obligatoria'
    )
    search_fields = ('texto', 'ayuda')
    readonly_fields = ('fecha_creacion', 'fecha_modificacion')
    ordering = ('ambito', 'grupo_tipo', 'orden')
    
    fieldsets = (
        ('Pregunta', {
            'fields': ('texto', 'ambito', 'orden', 'obligatoria', 'ayuda')
        }),
        ('Clasificación', {
            'fields': ('tipo_respuesta', 'nivel_riesgo', 'grupo_tipo')
        }),
        ('Lógica de Respuesta', {
            'fields': ('respuesta_correcta_es_si',),
            'description': 'Si está marcado, "SI" es la respuesta correcta. '
                          'Desmarca para preguntas donde "NO" es la respuesta correcta '
                          '(ej: "¿Tomó medicamentos que impidan conducir?")'
        }),
        ('Opciones (solo para listas)', {
            'fields': ('opciones_lista',),
            'classes': ('collapse',)
        }),
        ('Estado', {
            'fields': ('activa',)
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )
    
    def texto_corto(self, obj):
        """Muestra el texto truncado"""
        return obj.texto[:60] + '...' if len(obj.texto) > 60 else obj.texto
    texto_corto.short_description = 'Pregunta'
    
    def get_queryset(self, request):
        """Optimiza las consultas"""
        qs = super().get_queryset(request)
        return qs.select_related('tipo_respuesta', 'nivel_riesgo', 'grupo_tipo')


@admin.register(ReporteSalud)
class ReporteSaludAdmin(admin.ModelAdmin):
    """
    Administración de Reportes de Salud
    """
    list_display = ('conductor', 'fecha', 'apto', 'tiene_observaciones')
    list_filter = ('apto', 'fecha')
    search_fields = (
        'conductor__username',
        'conductor__first_name',
        'conductor__last_name',
        'observaciones'
    )
    readonly_fields = ('fecha',)
    date_hierarchy = 'fecha'
    
    fieldsets = (
        ('Información del Reporte', {
            'fields': ('conductor', 'fecha')
        }),
        ('Estado de Salud', {
            'fields': ('apto', 'observaciones')
        }),
    )
    
    def tiene_observaciones(self, obj):
        """Indica si hay observaciones"""
        return bool(obj.observaciones)
    tiene_observaciones.boolean = True
    tiene_observaciones.short_description = 'Tiene Obs.'
    
    def get_queryset(self, request):
        """Optimiza las consultas"""
        qs = super().get_queryset(request)
        return qs.select_related('conductor', 'conductor__rol')


class RespuestaInline(admin.TabularInline):
    """
    Inline para mostrar respuestas en la vista de Inspección
    """
    model = Respuesta
    extra = 0
    fields = ('pregunta', 'valor_respuesta')  # Eliminado imagen_evidencia
    readonly_fields = ('pregunta', 'valor_respuesta', 'fecha')
    can_delete = False
    
    def has_add_permission(self, request, obj=None):
        return False


@admin.register(InspeccionRealizada)
class InspeccionRealizadaAdmin(admin.ModelAdmin):
    """
    Administración de Inspecciones Realizadas
    """
    list_display = (
        'fecha',
        'conductor',
        'vehiculo',
        'estado_calculado',
        'vehiculo_sector',
        'cantidad_respuestas'
    )
    list_filter = (
        'estado_calculado',
        'fecha',
        'vehiculo__sector',
        'vehiculo__estado_operativo'
    )
    search_fields = (
        'conductor__username',
        'conductor__first_name',
        'conductor__last_name',
        'vehiculo__placa',
        'observaciones_generales'
    )
    readonly_fields = ('fecha', 'estado_calculado')
    date_hierarchy = 'fecha'
    
    fieldsets = (
        ('Información de la Inspección', {
            'fields': ('conductor', 'vehiculo', 'reporte_salud', 'fecha')
        }),
        ('Resultado', {
            'fields': ('estado_calculado', 'observaciones_generales')
        }),
    )
    
    inlines = [RespuestaInline]
    
    def vehiculo_sector(self, obj):
        """Muestra el sector del vehículo"""
        return obj.vehiculo.sector.nombre if obj.vehiculo.sector else '-'
    vehiculo_sector.short_description = 'Sector'
    
    def cantidad_respuestas(self, obj):
        """Muestra la cantidad de respuestas"""
        return obj.respuestas.count()
    cantidad_respuestas.short_description = 'Respuestas'
    
    def get_queryset(self, request):
        """Optimiza las consultas"""
        qs = super().get_queryset(request)
        return qs.select_related(
            'conductor',
            'conductor__rol',
            'vehiculo',
            'vehiculo__sector',
            'reporte_salud'
        ).prefetch_related('respuestas')


@admin.register(Respuesta)
class RespuestaAdmin(admin.ModelAdmin):
    """
    Administración de Respuestas
    """
    list_display = (
        'inspeccion',
        'pregunta_texto',
        'valor_respuesta',
        'es_critica',
        'fecha'
    )
    list_filter = (
        'pregunta__nivel_riesgo',
        'pregunta__ambito',
        'fecha'
    )
    search_fields = (
        'pregunta__texto',
        'valor_respuesta',
        'inspeccion_realizada__vehiculo__placa'
    )
    readonly_fields = ('fecha',)
    date_hierarchy = 'fecha'
    
    fieldsets = (
        ('Información', {
            'fields': ('inspeccion_realizada', 'pregunta', 'fecha')
        }),
        ('Respuesta', {
            'fields': ('valor_respuesta',)  # Eliminado imagen_evidencia
        }),
    )
    
    def inspeccion(self, obj):
        """Muestra info resumida de la inspección"""
        return f"{obj.inspeccion_realizada.vehiculo.placa} - {obj.inspeccion_realizada.fecha.strftime('%Y-%m-%d')}"
    inspeccion.short_description = 'Inspección'
    
    def pregunta_texto(self, obj):
        """Muestra el texto truncado de la pregunta"""
        texto = obj.pregunta.texto
        return texto[:50] + '...' if len(texto) > 50 else texto
    pregunta_texto.short_description = 'Pregunta'
    
    def es_critica(self, obj):
        """Indica si es una respuesta crítica"""
        return obj.es_falla_critica
    es_critica.boolean = True
    es_critica.short_description = 'Crítica'
    
    def get_queryset(self, request):
        """Optimiza las consultas"""
        qs = super().get_queryset(request)
        return qs.select_related(
            'inspeccion_realizada',
            'inspeccion_realizada__vehiculo',
            'pregunta',
            'pregunta__nivel_riesgo'
        )

