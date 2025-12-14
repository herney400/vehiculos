from django.db import models
from django.conf import settings


class Notificacion(models.Model):
    """
    Notificaciones internas del sistema para alertar a administradores
    Se crean automáticamente mediante signals cuando ocurren eventos importantes
    """
    TIPO_SALUD_CONDUCTOR = 'SALUD_CONDUCTOR'
    TIPO_VEHICULO_RIESGO_ALTO = 'VEHICULO_RIESGO_ALTO'
    TIPO_INSPECCION_RECHAZADA = 'INSPECCION_RECHAZADA'
    TIPO_SISTEMA = 'SISTEMA'
    
    TIPO_CHOICES = [
        (TIPO_SALUD_CONDUCTOR, 'Alerta de Salud del Conductor'),
        (TIPO_VEHICULO_RIESGO_ALTO, 'Vehículo con Falla de Alto Riesgo'),
        (TIPO_INSPECCION_RECHAZADA, 'Inspección Rechazada'),
        (TIPO_SISTEMA, 'Notificación del Sistema'),
    ]
    
    PRIORIDAD_ALTA = 'ALTA'
    PRIORIDAD_MEDIA = 'MEDIA'
    PRIORIDAD_BAJA = 'BAJA'
    
    PRIORIDAD_CHOICES = [
        (PRIORIDAD_ALTA, 'Alta'),
        (PRIORIDAD_MEDIA, 'Media'),
        (PRIORIDAD_BAJA, 'Baja'),
    ]
    
    tipo = models.CharField(
        max_length=50,
        choices=TIPO_CHOICES,
        help_text="Tipo de notificación"
    )
    titulo = models.CharField(
        max_length=200,
        help_text="Título de la notificación"
    )
    mensaje = models.TextField(
        help_text="Mensaje detallado de la notificación"
    )
    prioridad = models.CharField(
        max_length=20,
        choices=PRIORIDAD_CHOICES,
        default=PRIORIDAD_MEDIA,
        help_text="Prioridad de la notificación"
    )
    
    # Usuario destinatario (Admin)
    usuario_destino = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notificaciones',
        limit_choices_to={'rol__codigo': 'ADMIN'},
        blank=True,
        null=True,
        help_text="Usuario administrador destinatario (null = todos los admins)"
    )
    
    # Relaciones opcionales con otros modelos
    inspeccion_relacionada = models.ForeignKey(
        'inspections.InspeccionRealizada',
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='notificaciones',
        help_text="Inspección relacionada (si aplica)"
    )
    reporte_salud_relacionado = models.ForeignKey(
        'inspections.ReporteSalud',
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='notificaciones',
        help_text="Reporte de salud relacionado (si aplica)"
    )
    vehiculo_relacionado = models.ForeignKey(
        'fleet.Vehiculo',
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='notificaciones',
        help_text="Vehículo relacionado (si aplica)"
    )
    
    # Estado de la notificación
    leida = models.BooleanField(
        default=False,
        help_text="Indica si la notificación ha sido leída"
    )
    fecha_lectura = models.DateTimeField(
        blank=True,
        null=True,
        help_text="Fecha en que fue leída"
    )
    
    # Metadata
    fecha_creacion = models.DateTimeField(
        auto_now_add=True,
        help_text="Fecha de creación de la notificación"
    )
    
    class Meta:
        verbose_name = "Notificación"
        verbose_name_plural = "Notificaciones"
        ordering = ['-fecha_creacion']
        indexes = [
            models.Index(fields=['-fecha_creacion']),
            models.Index(fields=['leida', '-fecha_creacion']),
            models.Index(fields=['usuario_destino', 'leida']),
        ]
    
    def __str__(self):
        estado = "✓ Leída" if self.leida else "✗ No Leída"
        return f"[{self.get_tipo_display()}] {self.titulo} - {estado}"
    
    def marcar_como_leida(self):
        """Marca la notificación como leída"""
        if not self.leida:
            from django.utils import timezone
            self.leida = True
            self.fecha_lectura = timezone.now()
            self.save(update_fields=['leida', 'fecha_lectura'])
    
    @property
    def es_critica(self):
        """Retorna True si la notificación es de prioridad alta"""
        return self.prioridad == self.PRIORIDAD_ALTA
    
    @property
    def icono(self):
        """Retorna un emoji/icono según el tipo"""
        iconos = {
            self.TIPO_SALUD_CONDUCTOR: '🏥',
            self.TIPO_VEHICULO_RIESGO_ALTO: '🚨',
            self.TIPO_INSPECCION_RECHAZADA: '❌',
            self.TIPO_SISTEMA: '📢',
        }
        return iconos.get(self.tipo, '📬')












