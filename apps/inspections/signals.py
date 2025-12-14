from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.mail import send_mail
from django.conf import settings
from .models import InspeccionRealizada, ReporteSalud
from apps.fleet.models import Vehiculo


@receiver(post_save, sender=InspeccionRealizada)
def procesar_inspeccion(sender, instance, created, **kwargs):
    """
    Signal que se ejecuta después de guardar una InspeccionRealizada
    Implementa la lógica de negocio automática:
    1. Verificar si hay fallas críticas
    2. Cambiar estado del vehículo si es necesario
    3. Enviar alertas
    """
    # Solo procesar cuando se crea la inspección
    if not created:
        return
    
    # Verificar si la inspección tiene fallas críticas
    if instance.tiene_fallas_criticas:
        # 1. Cambiar estado de la inspección a NO_APROBADA
        if instance.estado_calculado != InspeccionRealizada.ESTADO_NO_APROBADA:
            instance.estado_calculado = InspeccionRealizada.ESTADO_NO_APROBADA
            instance.save(update_fields=['estado_calculado'])
        
        # 2. Cambiar estado del vehículo a NO_OPERATIVO
        vehiculo = instance.vehiculo
        if vehiculo.estado_operativo != Vehiculo.ESTADO_NO_OPERATIVO:
            vehiculo.estado_operativo = Vehiculo.ESTADO_NO_OPERATIVO
            vehiculo.save(update_fields=['estado_operativo'])
        
        # 3. Enviar alerta por email al administrador
        enviar_alerta_falla_critica(instance)
        
        # 4. Crear notificación interna
        crear_notificacion_falla_critica(instance)
    
    else:
        # Si no hay fallas críticas, marcar como APROBADA
        if instance.estado_calculado != InspeccionRealizada.ESTADO_APROBADA:
            instance.estado_calculado = InspeccionRealizada.ESTADO_APROBADA
            instance.save(update_fields=['estado_calculado'])


@receiver(post_save, sender=ReporteSalud)
def procesar_reporte_salud(sender, instance, created, **kwargs):
    """
    Signal que se ejecuta después de guardar un ReporteSalud
    Si el conductor NO está apto, envía alerta
    """
    # Solo procesar cuando se crea el reporte
    if not created:
        return
    
    # Si el conductor NO está apto, enviar alerta
    if not instance.apto:
        enviar_alerta_salud_conductor(instance)
        
        # Crear notificación interna
        crear_notificacion_salud_conductor(instance)


def enviar_alerta_falla_critica(inspeccion):
    """
    Envía email de alerta cuando se detecta una falla crítica en inspección
    """
    try:
        # Obtener respuestas críticas
        respuestas_criticas = inspeccion.respuestas.filter(
            pregunta__nivel_riesgo__bloquea_operacion=True
        ).select_related('pregunta', 'pregunta__nivel_riesgo')
        
        fallas = []
        for respuesta in respuestas_criticas:
            if respuesta.es_falla_critica:
                fallas.append(f"- {respuesta.pregunta.texto}: {respuesta.valor_respuesta}")
        
        # Construir mensaje
        asunto = f'🚨 ALERTA: Vehículo {inspeccion.vehiculo.placa} - Falla Crítica Detectada'
        
        mensaje = f"""
ALERTA DE INSPECCIÓN - FALLA CRÍTICA

Vehículo: {inspeccion.vehiculo.placa} ({inspeccion.vehiculo.marca} {inspeccion.vehiculo.modelo})
Sector: {inspeccion.vehiculo.sector.nombre}
Conductor: {inspeccion.conductor.get_full_name()}
Fecha: {inspeccion.fecha.strftime('%Y-%m-%d %H:%M')}

ESTADO ACTUAL DEL VEHÍCULO: NO OPERATIVO ⚠️

Fallas Críticas Detectadas:
{chr(10).join(fallas)}

Observaciones Generales:
{inspeccion.observaciones_generales or 'Sin observaciones'}

---
El vehículo ha sido marcado automáticamente como NO OPERATIVO.
Debe ser revisado y reparado antes de volver a operación.

Accede al sistema para más detalles:
http://192.168.56.10:8000/admin/inspections/inspeccionrealizada/{inspeccion.id}/change/
        """
        
        # Enviar email (en desarrollo se muestra en consola)
        send_mail(
            subject=asunto,
            message=mensaje,
            from_email=settings.DEFAULT_FROM_EMAIL if hasattr(settings, 'DEFAULT_FROM_EMAIL') else 'noreply@inspecciones.com',
            recipient_list=['admin@inspecciones.com'],  # TODO: Obtener emails de admins reales
            fail_silently=True,
        )
        
        print(f"✉️ Alerta enviada: Falla crítica en vehículo {inspeccion.vehiculo.placa}")
        
    except Exception as e:
        print(f"❌ Error al enviar alerta de falla crítica: {str(e)}")


def enviar_alerta_salud_conductor(reporte_salud):
    """
    Envía email de alerta cuando un conductor reporta NO estar apto
    """
    try:
        asunto = f'⚠️ ALERTA: Conductor {reporte_salud.conductor.get_full_name()} - No Apto para Conducir'
        
        mensaje = f"""
ALERTA DE SALUD - CONDUCTOR NO APTO

Conductor: {reporte_salud.conductor.get_full_name()}
Usuario: {reporte_salud.conductor.username}
Fecha: {reporte_salud.fecha.strftime('%Y-%m-%d %H:%M')}

ESTADO: NO APTO PARA CONDUCIR ⚠️

Observaciones reportadas:
{reporte_salud.observaciones or 'Sin observaciones específicas'}

---
El conductor ha reportado que NO está en condiciones de realizar inspecciones.
Se recomienda seguimiento inmediato.

Accede al sistema para más detalles:
http://192.168.56.10:8000/admin/inspections/reportesalud/{reporte_salud.id}/change/
        """
        
        # Enviar email
        send_mail(
            subject=asunto,
            message=mensaje,
            from_email=settings.DEFAULT_FROM_EMAIL if hasattr(settings, 'DEFAULT_FROM_EMAIL') else 'noreply@inspecciones.com',
            recipient_list=['admin@inspecciones.com'],  # TODO: Obtener emails de admins reales
            fail_silently=True,
        )
        
        print(f"✉️ Alerta enviada: Conductor {reporte_salud.conductor.get_full_name()} no apto")
        
    except Exception as e:
        print(f"❌ Error al enviar alerta de salud: {str(e)}")


def crear_notificacion_falla_critica(inspeccion):
    """
    Crea una notificación interna cuando se detecta una falla crítica
    """
    try:
        from apps.notifications.models import Notificacion
        from apps.users.models import Usuario
        
        # Obtener respuestas críticas
        respuestas_criticas = inspeccion.respuestas.filter(
            pregunta__nivel_riesgo__bloquea_operacion=True
        ).select_related('pregunta')
        
        fallas = []
        for respuesta in respuestas_criticas:
            if respuesta.es_falla_critica:
                fallas.append(f"- {respuesta.pregunta.texto}")
        
        # Crear notificación para cada administrador
        admins = Usuario.objects.filter(rol__codigo='ADMIN', activo=True)
        
        titulo = f'Vehículo {inspeccion.vehiculo.placa} - Falla Crítica Detectada'
        mensaje = f"""
Vehículo: {inspeccion.vehiculo.placa} ({inspeccion.vehiculo.marca} {inspeccion.vehiculo.modelo})
Sector: {inspeccion.vehiculo.sector.nombre}
Conductor: {inspeccion.conductor.get_full_name()}

ESTADO: VEHÍCULO NO OPERATIVO

Fallas Críticas:
{chr(10).join(fallas)}

El vehículo ha sido marcado automáticamente como NO OPERATIVO.
        """
        
        for admin in admins:
            Notificacion.objects.create(
                tipo=Notificacion.TIPO_VEHICULO_RIESGO_ALTO,
                titulo=titulo,
                mensaje=mensaje,
                prioridad=Notificacion.PRIORIDAD_ALTA,
                usuario_destino=admin,
                inspeccion_relacionada=inspeccion,
                vehiculo_relacionado=inspeccion.vehiculo
            )
        
        print(f"📬 Notificación creada: Falla crítica en vehículo {inspeccion.vehiculo.placa}")
        
    except Exception as e:
        print(f"❌ Error al crear notificación de falla crítica: {str(e)}")


def crear_notificacion_salud_conductor(reporte_salud):
    """
    Crea una notificación interna cuando un conductor reporta NO estar apto
    """
    try:
        from apps.notifications.models import Notificacion
        from apps.users.models import Usuario
        
        # Crear notificación para cada administrador
        admins = Usuario.objects.filter(rol__codigo='ADMIN', activo=True)
        
        titulo = f'Conductor {reporte_salud.conductor.get_full_name()} - No Apto'
        mensaje = f"""
Conductor: {reporte_salud.conductor.get_full_name()} ({reporte_salud.conductor.username})

ESTADO: NO APTO PARA CONDUCIR

Observaciones:
{reporte_salud.observaciones or 'Sin observaciones específicas'}

El conductor ha reportado que NO está en condiciones de realizar inspecciones.
Se recomienda seguimiento inmediato.
        """
        
        for admin in admins:
            Notificacion.objects.create(
                tipo=Notificacion.TIPO_SALUD_CONDUCTOR,
                titulo=titulo,
                mensaje=mensaje,
                prioridad=Notificacion.PRIORIDAD_ALTA,
                usuario_destino=admin,
                reporte_salud_relacionado=reporte_salud
            )
        
        print(f"📬 Notificación creada: Conductor {reporte_salud.conductor.get_full_name()} no apto")
        
    except Exception as e:
        print(f"❌ Error al crear notificación de salud: {str(e)}")

