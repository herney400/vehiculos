from django.core.management.base import BaseCommand
from apps.inspections.models import TipoRespuesta, NivelRiesgo, GrupoTipo


class Command(BaseCommand):
    help = 'Crea los datos maestros iniciales para el sistema de inspecciones'

    def handle(self, *args, **kwargs):
        """Ejecuta el comando"""
        
        self.stdout.write(self.style.SUCCESS('=' * 60))
        self.stdout.write(self.style.SUCCESS('Creando maestros de inspecciones...'))
        self.stdout.write(self.style.SUCCESS('=' * 60))
        self.stdout.write('')
        
        # ============================================
        # 1. TIPOS DE RESPUESTA
        # ============================================
        self.stdout.write(self.style.WARNING('📋 Creando Tipos de Respuesta...'))
        
        tipos_respuesta = [
            {
                'codigo': 'SI_NO',
                'nombre': 'Sí/No',
                'descripcion': 'Respuesta binaria: Sí o No',
                'requiere_opciones': False
            },
            {
                'codigo': 'TEXTO_LIBRE',
                'nombre': 'Texto Libre',
                'descripcion': 'Respuesta en formato de texto libre',
                'requiere_opciones': False
            },
            {
                'codigo': 'LISTA_OPCIONES',
                'nombre': 'Lista de Opciones',
                'descripcion': 'Selección de una opción de una lista predefinida',
                'requiere_opciones': True
            },
            {
                'codigo': 'NUMERICO',
                'nombre': 'Numérico',
                'descripcion': 'Respuesta numérica (ej: kilometraje, presión)',
                'requiere_opciones': False
            },
        ]
        
        for tipo_data in tipos_respuesta:
            tipo, created = TipoRespuesta.objects.get_or_create(
                codigo=tipo_data['codigo'],
                defaults=tipo_data
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'  ✓ {tipo.nombre} creado'))
            else:
                self.stdout.write(self.style.WARNING(f'  - {tipo.nombre} ya existe'))
        
        self.stdout.write('')
        
        # ============================================
        # 2. NIVELES DE RIESGO
        # ============================================
        self.stdout.write(self.style.WARNING('⚠️  Creando Niveles de Riesgo...'))
        
        niveles_riesgo = [
            {
                'codigo': 'ALTO',
                'nombre': 'Alto',
                'descripcion': 'Riesgo alto - Bloquea la operación del vehículo',
                'bloquea_operacion': True,
                'color': '#FF0000',  # Rojo
                'orden': 1
            },
            {
                'codigo': 'MEDIO',
                'nombre': 'Medio',
                'descripcion': 'Riesgo medio - Requiere atención pero no bloquea',
                'bloquea_operacion': False,
                'color': '#FFA500',  # Naranja
                'orden': 2
            },
            {
                'codigo': 'BAJO',
                'nombre': 'Bajo',
                'descripcion': 'Riesgo bajo - Observación menor',
                'bloquea_operacion': False,
                'color': '#008000',  # Verde
                'orden': 3
            },
        ]
        
        for nivel_data in niveles_riesgo:
            nivel, created = NivelRiesgo.objects.get_or_create(
                codigo=nivel_data['codigo'],
                defaults=nivel_data
            )
            if created:
                bloq = '🔒 Bloquea' if nivel.bloquea_operacion else '✓ No Bloquea'
                self.stdout.write(self.style.SUCCESS(f'  ✓ {nivel.nombre} creado ({bloq})'))
            else:
                self.stdout.write(self.style.WARNING(f'  - {nivel.nombre} ya existe'))
        
        self.stdout.write('')
        
        # ============================================
        # 3. GRUPOS DE TIPO (para preguntas de vehículo)
        # ============================================
        self.stdout.write(self.style.WARNING('🔧 Creando Grupos de Tipo...'))
        
        grupos_tipo = [
            {'nombre': 'Frenos', 'descripcion': 'Sistema de frenado del vehículo', 'orden': 1},
            {'nombre': 'Luces', 'descripcion': 'Sistema de iluminación', 'orden': 2},
            {'nombre': 'Neumáticos', 'descripcion': 'Estado de llantas y neumáticos', 'orden': 3},
            {'nombre': 'Motor', 'descripcion': 'Sistema del motor', 'orden': 4},
            {'nombre': 'Documentación', 'descripcion': 'Documentos del vehículo', 'orden': 5},
            {'nombre': 'Carrocería', 'descripcion': 'Estado de la carrocería y espejos', 'orden': 6},
            {'nombre': 'Limpieza', 'descripcion': 'Limpieza y presentación del vehículo', 'orden': 7},
            {'nombre': 'Equipamiento', 'descripcion': 'Equipo de seguridad y herramientas', 'orden': 8},
        ]
        
        for grupo_data in grupos_tipo:
            grupo, created = GrupoTipo.objects.get_or_create(
                nombre=grupo_data['nombre'],
                defaults=grupo_data
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'  ✓ {grupo.nombre} creado'))
            else:
                self.stdout.write(self.style.WARNING(f'  - {grupo.nombre} ya existe'))
        
        self.stdout.write('')
        
        # ============================================
        # RESUMEN
        # ============================================
        self.stdout.write(self.style.SUCCESS('=' * 60))
        self.stdout.write(self.style.SUCCESS('✅ Maestros creados exitosamente'))
        self.stdout.write(self.style.SUCCESS('=' * 60))
        self.stdout.write('')
        self.stdout.write(f'  📋 Tipos de Respuesta: {TipoRespuesta.objects.count()}')
        self.stdout.write(f'  ⚠️  Niveles de Riesgo: {NivelRiesgo.objects.count()}')
        self.stdout.write(f'  🔧 Grupos de Tipo: {GrupoTipo.objects.count()}')
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('Siguiente paso: Crear preguntas desde el Admin de Django'))
        self.stdout.write('')












