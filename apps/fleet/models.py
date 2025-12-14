from django.db import models
from django.conf import settings


class Propietario(models.Model):
    """
    Maestro de Propietarios de vehículos
    Puede ser persona natural o empresa
    """
    TIPO_PERSONA = 'PERSONA'
    TIPO_EMPRESA = 'EMPRESA'
    
    TIPO_CHOICES = [
        (TIPO_PERSONA, 'Persona Natural'),
        (TIPO_EMPRESA, 'Empresa'),
    ]
    
    nombre = models.CharField(
        max_length=200,
        help_text="Nombre completo o razón social"
    )
    documento = models.CharField(
        max_length=50,
        unique=True,
        help_text="Cédula, NIT o documento de identificación"
    )
    tipo = models.CharField(
        max_length=20,
        choices=TIPO_CHOICES,
        default=TIPO_PERSONA,
        help_text="Tipo de propietario"
    )
    telefono = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text="Teléfono de contacto"
    )
    email = models.EmailField(
        blank=True,
        null=True,
        help_text="Correo electrónico"
    )
    direccion = models.TextField(
        blank=True,
        null=True,
        help_text="Dirección física"
    )
    activo = models.BooleanField(
        default=True,
        help_text="Indica si el propietario está activo"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Propietario"
        verbose_name_plural = "Propietarios"
        ordering = ['nombre']
    
    def __str__(self):
        return f"{self.nombre} ({self.documento})"
    
    @property
    def cantidad_vehiculos(self):
        """Retorna la cantidad de vehículos de este propietario"""
        return self.vehiculos.count()


class Sector(models.Model):
    """
    Maestro de Sectores/Zonas geográficas o divisiones operativas
    Ej: "Zona Norte", "Zona Sur", "Operaciones Nocturnas", etc.
    """
    nombre = models.CharField(
        max_length=100,
        unique=True,
        help_text="Nombre del sector o zona"
    )
    descripcion = models.TextField(
        blank=True,
        null=True,
        help_text="Descripción detallada del sector"
    )
    codigo = models.CharField(
        max_length=20,
        unique=True,
        blank=True,
        null=True,
        help_text="Código corto del sector (opcional)"
    )
    activo = models.BooleanField(
        default=True,
        help_text="Indica si el sector está activo"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Sector"
        verbose_name_plural = "Sectores"
        ordering = ['nombre']
    
    def __str__(self):
        return self.nombre
    
    @property
    def cantidad_vehiculos(self):
        """Retorna la cantidad de vehículos en este sector"""
        return self.vehiculos.count()


class Vehiculo(models.Model):
    """
    Modelo de Vehículo de la flota
    """
    ESTADO_OPERATIVO = 'OPERATIVO'
    ESTADO_NO_OPERATIVO = 'NO_OPERATIVO'
    
    ESTADO_CHOICES = [
        (ESTADO_OPERATIVO, 'Operativo'),
        (ESTADO_NO_OPERATIVO, 'No Operativo'),
    ]
    
    placa = models.CharField(
        max_length=20,
        unique=True,
        help_text="Placa única del vehículo"
    )
    marca = models.CharField(
        max_length=50,
        help_text="Marca del vehículo (ej: Toyota, Chevrolet)"
    )
    modelo = models.CharField(
        max_length=50,
        help_text="Modelo del vehículo (ej: Hilux, Corolla)"
    )
    año = models.IntegerField(
        help_text="Año de fabricación del vehículo"
    )
    color = models.CharField(
        max_length=30,
        blank=True,
        null=True,
        help_text="Color del vehículo"
    )
    numero_interno = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text="Número interno de identificación (opcional)"
    )
    
    # Relación con Sector
    sector = models.ForeignKey(
        Sector,
        on_delete=models.PROTECT,
        related_name='vehiculos',
        help_text="Sector al que pertenece el vehículo"
    )
    
    # Relación con Propietario
    propietario = models.ForeignKey(
        Propietario,
        on_delete=models.PROTECT,
        related_name='vehiculos',
        blank=True,
        null=True,
        help_text="Propietario del vehículo"
    )
    
    # Estado operativo (se actualiza automáticamente con las inspecciones)
    estado_operativo = models.CharField(
        max_length=20,
        choices=ESTADO_CHOICES,
        default=ESTADO_OPERATIVO,
        help_text="Estado operativo del vehículo"
    )
    
    # Información adicional
    kilometraje = models.IntegerField(
        blank=True,
        null=True,
        help_text="Kilometraje actual del vehículo"
    )
    observaciones = models.TextField(
        blank=True,
        null=True,
        help_text="Observaciones generales del vehículo"
    )
    
    activo = models.BooleanField(
        default=True,
        help_text="Indica si el vehículo está activo en el sistema"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Vehículo"
        verbose_name_plural = "Vehículos"
        ordering = ['placa']
    
    def __str__(self):
        return f"{self.placa} - {self.marca} {self.modelo}"
    
    @property
    def es_operativo(self):
        """Retorna True si el vehículo está operativo"""
        return self.estado_operativo == self.ESTADO_OPERATIVO
    
    @property
    def conductores_asignados(self):
        """Retorna los conductores asignados a este vehículo"""
        return [asig.conductor for asig in self.asignaciones.select_related('conductor')]


class AsignacionVehiculo(models.Model):
    """
    Relación Muchos a Muchos entre Conductores y Vehículos
    Permite definir qué conductores están autorizados para inspeccionar qué vehículos
    """
    conductor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='vehiculos_asignados',
        limit_choices_to={'rol__codigo': 'CONDUCTOR'},
        help_text="Conductor al que se asigna el vehículo"
    )
    vehiculo = models.ForeignKey(
        Vehiculo,
        on_delete=models.CASCADE,
        related_name='asignaciones',
        help_text="Vehículo asignado"
    )
    fecha_asignacion = models.DateTimeField(
        auto_now_add=True,
        help_text="Fecha en que se realizó la asignación"
    )
    activo = models.BooleanField(
        default=True,
        help_text="Indica si la asignación está activa"
    )
    observaciones = models.TextField(
        blank=True,
        null=True,
        help_text="Observaciones sobre la asignación"
    )
    
    class Meta:
        verbose_name = "Asignación de Vehículo"
        verbose_name_plural = "Asignaciones de Vehículos"
        ordering = ['-fecha_asignacion']
        # Un conductor no puede tener el mismo vehículo asignado más de una vez activo
        unique_together = [['conductor', 'vehiculo', 'activo']]
    
    def __str__(self):
        return f"{self.conductor.get_full_name()} → {self.vehiculo.placa}"












