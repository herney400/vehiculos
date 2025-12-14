from django.core.management.base import BaseCommand
from apps.users.models import Rol


class Command(BaseCommand):
    help = 'Crea los roles iniciales del sistema (Admin y Conductor)'

    def handle(self, *args, **kwargs):
        """Ejecuta el comando"""
        
        # Verificar si ya existen los roles
        if Rol.objects.filter(codigo='ADMIN').exists():
            self.stdout.write(
                self.style.WARNING('El rol ADMIN ya existe.')
            )
        else:
            Rol.objects.create(
                codigo='ADMIN',
                nombre='Administrador',
                descripcion='Usuario con acceso completo al sistema. Puede gestionar usuarios, vehículos, sectores y configurar inspecciones.'
            )
            self.stdout.write(
                self.style.SUCCESS('✓ Rol ADMIN creado exitosamente.')
            )
        
        if Rol.objects.filter(codigo='CONDUCTOR').exists():
            self.stdout.write(
                self.style.WARNING('El rol CONDUCTOR ya existe.')
            )
        else:
            Rol.objects.create(
                codigo='CONDUCTOR',
                nombre='Conductor',
                descripcion='Usuario que realiza chequeos de salud e inspecciones de vehículos asignados.'
            )
            self.stdout.write(
                self.style.SUCCESS('✓ Rol CONDUCTOR creado exitosamente.')
            )
        
        # Mostrar resumen
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('=' * 50))
        self.stdout.write(self.style.SUCCESS('Roles en el sistema:'))
        self.stdout.write(self.style.SUCCESS('=' * 50))
        
        for rol in Rol.objects.all():
            self.stdout.write(f'  • {rol.codigo} - {rol.nombre}')
        
        self.stdout.write('')
        self.stdout.write(
            self.style.SUCCESS('¡Roles iniciales configurados correctamente!')
        )












