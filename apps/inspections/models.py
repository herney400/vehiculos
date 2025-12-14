from django.db import models
from django.conf import settings
from apps.fleet.models import Vehiculo


class TipoRespuesta(models.Model):
    """
    Maestro de Tipos de Respuesta para las preguntas
    Ejemplos: Sí/No, Texto Libre, Lista Desplegable, Numérico
    """
    codigo = models.CharField(
        max_length=50,
        unique=True,
        help_text="Código único del tipo de respuesta (ej: SI_NO, TEXTO_LIBRE)"
    )
    nombre = models.CharField(
        max_length=100,
        help_text="Nombre descriptivo del tipo de respuesta"
    )
    descripcion = models.TextField(
        blank=True,
        null=True,
        help_text="Descripción detallada del tipo de respuesta"
    )
    requiere_opciones = models.BooleanField(
        default=False,
        help_text="Indica si este tipo requiere opciones predefinidas (ej: lista desplegable)"
    )
    activo = models.BooleanField(
        default=True,
        help_text="Indica si el tipo está activo"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Tipo de Respuesta"
        verbose_name_plural = "Tipos de Respuesta"
        ordering = ['nombre']
    
    def __str__(self):
        return self.nombre


class NivelRiesgo(models.Model):
    """
    Maestro de Niveles de Riesgo para las preguntas
    Ejemplos: Alto, Medio, Bajo
    """
    codigo = models.CharField(
        max_length=50,
        unique=True,
        help_text="Código único del nivel de riesgo (ej: ALTO, MEDIO, BAJO)"
    )
    nombre = models.CharField(
        max_length=100,
        help_text="Nombre descriptivo del nivel de riesgo"
    )
    descripcion = models.TextField(
        blank=True,
        null=True,
        help_text="Descripción del nivel de riesgo"
    )
    bloquea_operacion = models.BooleanField(
        default=False,
        help_text="Si es True, una falla en pregunta con este nivel bloquea el vehículo"
    )
    color = models.CharField(
        max_length=7,
        default='#000000',
        help_text="Color hexadecimal para mostrar en UI (ej: #FF0000 para rojo)"
    )
    orden = models.IntegerField(
        default=0,
        help_text="Orden de importancia (menor número = mayor prioridad)"
    )
    activo = models.BooleanField(
        default=True,
        help_text="Indica si el nivel está activo"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Nivel de Riesgo"
        verbose_name_plural = "Niveles de Riesgo"
        ordering = ['orden', 'nombre']
    
    def __str__(self):
        return self.nombre


class GrupoTipo(models.Model):
    """
    Maestro de Grupos de Tipo para agrupar preguntas de vehículos
    Ejemplos: Frenos, Luces, Documentación, Motor, Neumáticos
    Solo aplica a preguntas de VEHÍCULO
    """
    nombre = models.CharField(
        max_length=100,
        unique=True,
        help_text="Nombre del grupo (ej: Frenos, Luces, Documentación)"
    )
    descripcion = models.TextField(
        blank=True,
        null=True,
        help_text="Descripción del grupo"
    )
    orden = models.IntegerField(
        default=0,
        help_text="Orden de visualización en el formulario"
    )
    activo = models.BooleanField(
        default=True,
        help_text="Indica si el grupo está activo"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Grupo de Tipo"
        verbose_name_plural = "Grupos de Tipo"
        ordering = ['orden', 'nombre']
    
    def __str__(self):
        return self.nombre
    
    @property
    def cantidad_preguntas(self):
        """Retorna la cantidad de preguntas en este grupo"""
        return self.preguntas.filter(activa=True).count()


class Pregunta(models.Model):
    """
    Modelo de Pregunta para inspecciones
    Puede ser de SALUD (conductor) o VEHÍCULO
    """
    AMBITO_SALUD = 'SALUD'
    AMBITO_VEHICULO = 'VEHICULO'
    
    AMBITO_CHOICES = [
        (AMBITO_SALUD, 'Chequeo de Salud del Conductor'),
        (AMBITO_VEHICULO, 'Inspección de Vehículo'),
    ]
    
    texto = models.TextField(
        help_text="Texto de la pregunta (ej: ¿Funcionan los frenos?)"
    )
    ambito = models.CharField(
        max_length=20,
        choices=AMBITO_CHOICES,
        help_text="Ámbito de la pregunta: Salud del conductor o Inspección del vehículo"
    )
    tipo_respuesta = models.ForeignKey(
        TipoRespuesta,
        on_delete=models.PROTECT,
        related_name='preguntas',
        help_text="Tipo de respuesta requerida"
    )
    nivel_riesgo = models.ForeignKey(
        NivelRiesgo,
        on_delete=models.PROTECT,
        related_name='preguntas',
        help_text="Nivel de riesgo de esta pregunta"
    )
    grupo_tipo = models.ForeignKey(
        GrupoTipo,
        on_delete=models.PROTECT,
        related_name='preguntas',
        blank=True,
        null=True,
        help_text="Grupo al que pertenece (solo para preguntas de VEHÍCULO)"
    )
    opciones_lista = models.JSONField(
        blank=True,
        null=True,
        help_text="Opciones para respuestas tipo lista (formato JSON: ['Opción 1', 'Opción 2'])"
    )
    orden = models.IntegerField(
        default=0,
        help_text="Orden de la pregunta en el formulario"
    )
    obligatoria = models.BooleanField(
        default=True,
        help_text="Indica si la pregunta es obligatoria"
    )
    respuesta_correcta_es_si = models.BooleanField(
        default=True,
        help_text="Si es True, responder 'SI' es la respuesta correcta/positiva. "
                  "Si es False, responder 'NO' es la respuesta correcta "
                  "(ej: '¿Tomó medicamentos que impidan conducir?' - NO es la respuesta correcta)"
    )
    ayuda = models.TextField(
        blank=True,
        null=True,
        help_text="Texto de ayuda o instrucciones adicionales"
    )
    activa = models.BooleanField(
        default=True,
        help_text="Indica si la pregunta está activa"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Pregunta"
        verbose_name_plural = "Preguntas"
        ordering = ['ambito', 'grupo_tipo', 'orden', 'id']
    
    def __str__(self):
        ambito_label = dict(self.AMBITO_CHOICES)[self.ambito]
        return f"[{ambito_label}] {self.texto[:50]}"
    
    def clean(self):
        """Validaciones personalizadas"""
        from django.core.exceptions import ValidationError
        
        # Si es pregunta de VEHÍCULO, debe tener grupo_tipo
        if self.ambito == self.AMBITO_VEHICULO and not self.grupo_tipo:
            raise ValidationError({
                'grupo_tipo': 'Las preguntas de vehículo deben tener un grupo asignado.'
            })
        
        # Si es pregunta de SALUD, NO debe tener grupo_tipo
        if self.ambito == self.AMBITO_SALUD and self.grupo_tipo:
            raise ValidationError({
                'grupo_tipo': 'Las preguntas de salud no deben tener grupo asignado.'
            })
        
        # Si el tipo requiere opciones, validar que existan
        if self.tipo_respuesta and self.tipo_respuesta.requiere_opciones:
            if not self.opciones_lista or len(self.opciones_lista) == 0:
                raise ValidationError({
                    'opciones_lista': f'El tipo de respuesta "{self.tipo_respuesta}" requiere opciones.'
                })
    
    def save(self, *args, **kwargs):
        """Ejecutar validaciones antes de guardar"""
        self.clean()
        super().save(*args, **kwargs)
    
    @property
    def es_critica(self):
        """Retorna True si la pregunta es de alto riesgo y bloquea operación"""
        return self.nivel_riesgo.bloquea_operacion if self.nivel_riesgo else False


class ReporteSalud(models.Model):
    """
    Reporte de Salud del Conductor
    Se completa ANTES de realizar inspecciones de vehículos
    """
    conductor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reportes_salud',
        limit_choices_to={'rol__codigo': 'CONDUCTOR'},
        help_text="Conductor que reporta su estado de salud"
    )
    fecha = models.DateTimeField(
        auto_now_add=True,
        help_text="Fecha y hora del reporte"
    )
    apto = models.BooleanField(
        help_text="True si el conductor está apto para conducir"
    )
    observaciones = models.TextField(
        blank=True,
        null=True,
        help_text="Observaciones o síntomas reportados"
    )
    
    class Meta:
        verbose_name = "Reporte de Salud"
        verbose_name_plural = "Reportes de Salud"
        ordering = ['-fecha']
    
    def __str__(self):
        estado = "✓ Apto" if self.apto else "✗ No Apto"
        return f"{self.conductor.get_full_name()} - {estado} ({self.fecha.strftime('%Y-%m-%d %H:%M')})"


class InspeccionRealizada(models.Model):
    """
    Registro de una inspección de vehículo completada
    """
    ESTADO_APROBADA = 'APROBADA'
    ESTADO_NO_APROBADA = 'NO_APROBADA'
    
    ESTADO_CHOICES = [
        (ESTADO_APROBADA, 'Aprobada'),
        (ESTADO_NO_APROBADA, 'No Aprobada'),
    ]
    
    conductor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='inspecciones_realizadas',
        limit_choices_to={'rol__codigo': 'CONDUCTOR'},
        help_text="Conductor que realizó la inspección"
    )
    vehiculo = models.ForeignKey(
        Vehiculo,
        on_delete=models.CASCADE,
        related_name='inspecciones',
        help_text="Vehículo inspeccionado"
    )
    reporte_salud = models.ForeignKey(
        ReporteSalud,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='inspecciones',
        help_text="Reporte de salud asociado (realizado antes de la inspección)"
    )
    fecha = models.DateTimeField(
        auto_now_add=True,
        help_text="Fecha y hora de la inspección"
    )
    estado_calculado = models.CharField(
        max_length=20,
        choices=ESTADO_CHOICES,
        default=ESTADO_APROBADA,
        help_text="Estado calculado automáticamente según respuestas críticas"
    )
    observaciones_generales = models.TextField(
        blank=True,
        null=True,
        help_text="Observaciones generales de la inspección"
    )
    
    class Meta:
        verbose_name = "Inspección Realizada"
        verbose_name_plural = "Inspecciones Realizadas"
        ordering = ['-fecha']
    
    def __str__(self):
        return f"{self.vehiculo.placa} - {self.conductor.get_full_name()} ({self.fecha.strftime('%Y-%m-%d %H:%M')})"
    
    @property
    def tiene_fallas_criticas(self):
        """Verifica si la inspección tiene fallas en preguntas críticas"""
        respuestas_criticas = self.respuestas.filter(
            pregunta__nivel_riesgo__bloquea_operacion=True
        ).select_related('pregunta', 'pregunta__nivel_riesgo')
        
        for respuesta in respuestas_criticas:
            # Lógica simple: si la respuesta es "NO" en pregunta crítica = falla
            if respuesta.valor_respuesta.upper() in ['NO', 'N', 'FALSE', '0']:
                return True
        
        return False


class Respuesta(models.Model):
    """
    Respuesta individual a una pregunta dentro de una inspección
    """
    inspeccion_realizada = models.ForeignKey(
        InspeccionRealizada,
        on_delete=models.CASCADE,
        related_name='respuestas',
        help_text="Inspección a la que pertenece esta respuesta"
    )
    pregunta = models.ForeignKey(
        Pregunta,
        on_delete=models.PROTECT,
        related_name='respuestas',
        help_text="Pregunta respondida"
    )
    valor_respuesta = models.TextField(
        help_text="Valor de la respuesta (almacenado como texto)"
    )
    # imagen_evidencia = models.ImageField(
    #     upload_to='inspecciones/evidencias/%Y/%m/%d/',
    #     blank=True,
    #     null=True,
    #     help_text="Imagen de evidencia (opcional)"
    # )
    # TODO: Descomentar cuando se instale Pillow: pip install Pillow
    fecha = models.DateTimeField(
        auto_now_add=True,
        help_text="Fecha de la respuesta"
    )
    
    class Meta:
        verbose_name = "Respuesta"
        verbose_name_plural = "Respuestas"
        ordering = ['pregunta__orden']
        unique_together = [['inspeccion_realizada', 'pregunta']]
    
    def __str__(self):
        return f"{self.pregunta.texto[:30]}... → {self.valor_respuesta[:20]}"
    
    @property
    def es_falla_critica(self):
        """Verifica si esta respuesta representa una falla crítica"""
        if not self.pregunta.es_critica:
            return False
        
        # Lógica simple: respuestas negativas en preguntas críticas
        return self.valor_respuesta.upper() in ['NO', 'N', 'FALSE', '0']

