from django.contrib import admin
from django.utils.html import format_html
from .models import Notificacion


@admin.register(Notificacion)
class NotificacionAdmin(admin.ModelAdmin):
    """
    Administración de Notificaciones
    """
    list_display = (
        'icono_display',
        'titulo_corto',
        'tipo',
        'prioridad_display',
        'leida_display',
        'usuario_destino',
        'fecha_creacion'
    )
    list_filter = (
        'leida',
        'tipo',
        'prioridad',
        'fecha_creacion'
    )
    search_fields = (
        'titulo',
        'mensaje',
        'usuario_destino__username',
        'usuario_destino__first_name',
        'usuario_destino__last_name'
    )
    readonly_fields = (
        'fecha_creacion',
        'fecha_lectura',
        'inspeccion_relacionada',
        'reporte_salud_relacionado',
        'vehiculo_relacionado'
    )
    date_hierarchy = 'fecha_creacion'
    actions = ['marcar_como_leidas', 'marcar_como_no_leidas']
    
    fieldsets = (
        ('Información de la Notificación', {
            'fields': ('tipo', 'titulo', 'mensaje', 'prioridad')
        }),
        ('Destinatario', {
            'fields': ('usuario_destino',)
        }),
        ('Relaciones', {
            'fields': (
                'inspeccion_relacionada',
                'reporte_salud_relacionado',
                'vehiculo_relacionado'
            ),
            'classes': ('collapse',)
        }),
        ('Estado', {
            'fields': ('leida', 'fecha_lectura')
        }),
        ('Metadata', {
            'fields': ('fecha_creacion',),
            'classes': ('collapse',)
        }),
    )
    
    def icono_display(self, obj):
        """Muestra el icono según el tipo"""
        return obj.icono
    icono_display.short_description = ''
    
    def titulo_corto(self, obj):
        """Muestra el título truncado"""
        max_length = 60
        if len(obj.titulo) > max_length:
            return obj.titulo[:max_length] + '...'
        return obj.titulo
    titulo_corto.short_description = 'Título'
    
    def prioridad_display(self, obj):
        """Muestra la prioridad con color"""
        colores = {
            'ALTA': '#FF0000',
            'MEDIA': '#FFA500',
            'BAJA': '#008000',
        }
        color = colores.get(obj.prioridad, '#000000')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_prioridad_display()
        )
    prioridad_display.short_description = 'Prioridad'
    
    def leida_display(self, obj):
        """Muestra el estado de lectura con formato"""
        if obj.leida:
            return format_html(
                '<span style="color: green;">✓ Leída</span>'
            )
        return format_html(
            '<span style="color: red; font-weight: bold;">✗ No Leída</span>'
        )
    leida_display.short_description = 'Estado'
    
    def marcar_como_leidas(self, request, queryset):
        """Acción para marcar notificaciones como leídas"""
        count = 0
        for notificacion in queryset:
            if not notificacion.leida:
                notificacion.marcar_como_leida()
                count += 1
        
        self.message_user(
            request,
            f'{count} notificación(es) marcada(s) como leída(s).'
        )
    marcar_como_leidas.short_description = "Marcar como leídas"
    
    def marcar_como_no_leidas(self, request, queryset):
        """Acción para marcar notificaciones como no leídas"""
        count = queryset.filter(leida=True).update(
            leida=False,
            fecha_lectura=None
        )
        self.message_user(
            request,
            f'{count} notificación(es) marcada(s) como no leída(s).'
        )
    marcar_como_no_leidas.short_description = "Marcar como no leídas"
    
    def get_queryset(self, request):
        """Optimiza las consultas"""
        qs = super().get_queryset(request)
        return qs.select_related(
            'usuario_destino',
            'inspeccion_relacionada',
            'reporte_salud_relacionado',
            'vehiculo_relacionado'
        )












