from django.contrib import admin
from .models import Propietario, Sector, Vehiculo, AsignacionVehiculo


@admin.register(Propietario)
class PropietarioAdmin(admin.ModelAdmin):
    """
    Administración de Propietarios
    """
    list_display = ('nombre', 'documento', 'tipo', 'telefono', 'cantidad_vehiculos', 'activo')
    list_filter = ('tipo', 'activo', 'fecha_creacion')
    search_fields = ('nombre', 'documento', 'email', 'telefono')
    readonly_fields = ('fecha_creacion', 'fecha_modificacion')
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('nombre', 'documento', 'tipo')
        }),
        ('Contacto', {
            'fields': ('telefono', 'email', 'direccion')
        }),
        ('Estado', {
            'fields': ('activo',)
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )
    
    def cantidad_vehiculos(self, obj):
        """Muestra la cantidad de vehículos del propietario"""
        return obj.cantidad_vehiculos
    cantidad_vehiculos.short_description = 'Vehículos'


@admin.register(Sector)
class SectorAdmin(admin.ModelAdmin):
    """
    Administración de Sectores
    """
    list_display = ('nombre', 'codigo', 'cantidad_vehiculos', 'activo', 'fecha_creacion')
    list_filter = ('activo', 'fecha_creacion')
    search_fields = ('nombre', 'codigo', 'descripcion')
    readonly_fields = ('fecha_creacion', 'fecha_modificacion')
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('nombre', 'codigo', 'descripcion')
        }),
        ('Estado', {
            'fields': ('activo',)
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )
    
    def cantidad_vehiculos(self, obj):
        """Muestra la cantidad de vehículos en el sector"""
        return obj.cantidad_vehiculos
    cantidad_vehiculos.short_description = 'Vehículos'


class AsignacionVehiculoInline(admin.TabularInline):
    """
    Inline para mostrar asignaciones de conductores en la vista de Vehículo
    """
    model = AsignacionVehiculo
    extra = 1
    fields = ('conductor', 'activo', 'fecha_asignacion', 'observaciones')
    readonly_fields = ('fecha_asignacion',)
    autocomplete_fields = ['conductor']


@admin.register(Vehiculo)
class VehiculoAdmin(admin.ModelAdmin):
    """
    Administración de Vehículos
    """
    list_display = (
        'placa',
        'marca',
        'modelo',
        'año',
        'propietario',
        'sector',
        'estado_operativo',
        'activo',
        'fecha_modificacion'
    )
    list_filter = (
        'estado_operativo',
        'activo',
        'sector',
        'propietario',
        'marca',
        'año'
    )
    search_fields = ('placa', 'marca', 'modelo', 'numero_interno', 'observaciones', 'propietario__nombre')
    readonly_fields = ('fecha_creacion', 'fecha_modificacion')
    autocomplete_fields = ['sector', 'propietario']
    
    fieldsets = (
        ('Información del Vehículo', {
            'fields': ('placa', 'marca', 'modelo', 'año', 'color', 'numero_interno')
        }),
        ('Propietario y Sector', {
            'fields': ('propietario', 'sector')
        }),
        ('Estado', {
            'fields': ('estado_operativo',)
        }),
        ('Información Adicional', {
            'fields': ('kilometraje', 'observaciones')
        }),
        ('Estado del Registro', {
            'fields': ('activo',)
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [AsignacionVehiculoInline]
    
    def get_queryset(self, request):
        """Optimiza las consultas incluyendo el sector y propietario"""
        qs = super().get_queryset(request)
        return qs.select_related('sector', 'propietario')


@admin.register(AsignacionVehiculo)
class AsignacionVehiculoAdmin(admin.ModelAdmin):
    """
    Administración de Asignaciones de Vehículos
    """
    list_display = (
        'conductor',
        'vehiculo',
        'fecha_asignacion',
        'activo'
    )
    list_filter = ('activo', 'fecha_asignacion')
    search_fields = (
        'conductor__username',
        'conductor__first_name',
        'conductor__last_name',
        'vehiculo__placa'
    )
    readonly_fields = ('fecha_asignacion',)
    autocomplete_fields = ['conductor', 'vehiculo']
    
    fieldsets = (
        ('Asignación', {
            'fields': ('conductor', 'vehiculo')
        }),
        ('Detalles', {
            'fields': ('activo', 'observaciones', 'fecha_asignacion')
        }),
    )
    
    def get_queryset(self, request):
        """Optimiza las consultas incluyendo conductor y vehículo"""
        qs = super().get_queryset(request)
        return qs.select_related('conductor', 'vehiculo', 'vehiculo__sector')
