from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from apps.users.models import Rol
import getpass


class Command(BaseCommand):
    help = 'Crea un usuario administrador con rol ADMIN asignado'

    def add_arguments(self, parser):
        parser.add_argument(
            '--username',
            type=str,
            help='Nombre de usuario (requerido)',
        )
        parser.add_argument(
            '--email',
            type=str,
            help='Correo electrónico',
        )
        parser.add_argument(
            '--password',
            type=str,
            help='Contraseña (si no se proporciona, se pedirá de forma interactiva)',
        )

    def handle(self, *args, **options):
        User = get_user_model()
        
        # Obtener el rol ADMIN
        try:
            rol_admin = Rol.objects.get(codigo='ADMIN')
        except Rol.DoesNotExist:
            self.stdout.write(
                self.style.ERROR('❌ El rol ADMIN no existe. Ejecuta primero: python manage.py crear_roles_iniciales')
            )
            return
        
        # Obtener datos del usuario
        username = options.get('username')
        email = options.get('email')
        password = options.get('password')
        
        if not username:
            username = input('Username: ')
        
        if not username:
            self.stdout.write(self.style.ERROR('❌ El username es requerido'))
            return
        
        # Verificar si el usuario ya existe
        if User.objects.filter(username=username).exists():
            self.stdout.write(
                self.style.ERROR(f'❌ Ya existe un usuario con username: {username}')
            )
            return
        
        if not email:
            email = input('Email: ')
        
        if not password:
            password = getpass.getpass('Password: ')
            password2 = getpass.getpass('Password (confirmación): ')
            
            if password != password2:
                self.stdout.write(self.style.ERROR('❌ Las contraseñas no coinciden'))
                return
        
        if not password:
            self.stdout.write(self.style.ERROR('❌ La contraseña es requerida'))
            return
        
        # Datos opcionales
        first_name = input('Nombres (opcional): ') or ''
        last_name = input('Apellidos (opcional): ') or ''
        telefono = input('Teléfono (opcional): ') or None
        documento = input('Documento de identidad (opcional): ') or None
        
        try:
            # Crear el usuario directamente con el rol asignado
            user = User(
                username=username,
                email=email,
                password=make_password(password),
                first_name=first_name,
                last_name=last_name,
                rol=rol_admin,  # ← Asignar rol ANTES de guardar
                telefono=telefono,
                documento_identidad=documento,
                is_staff=True,
                is_superuser=True,
                is_active=True,
                activo=True,
            )
            user.save()
            
            self.stdout.write('')
            self.stdout.write(self.style.SUCCESS('=' * 50))
            self.stdout.write(self.style.SUCCESS('✅ ¡Administrador creado exitosamente!'))
            self.stdout.write(self.style.SUCCESS('=' * 50))
            self.stdout.write(f'  Username: {username}')
            self.stdout.write(f'  Email: {email}')
            self.stdout.write(f'  Rol: {rol_admin.nombre}')
            self.stdout.write(f'  Superuser: Sí')
            self.stdout.write('')
            
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'❌ Error al crear el administrador: {str(e)}')
            )
