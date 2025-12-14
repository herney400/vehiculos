from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import Rol, Usuario


class RolSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Rol
    """
    class Meta:
        model = Rol
        fields = ['id', 'codigo', 'nombre', 'descripcion', 'activo', 'fecha_creacion']
        read_only_fields = ['fecha_creacion']


class UsuarioSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Usuario (lectura)
    """
    rol_detalle = RolSerializer(source='rol', read_only=True)
    nombre_completo = serializers.SerializerMethodField()
    
    class Meta:
        model = Usuario
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'rol', 'rol_detalle', 'nombre_completo',
            'telefono', 'documento_identidad', 'activo',
            'is_staff', 'date_joined', 'fecha_creacion'
        ]
        read_only_fields = ['date_joined', 'fecha_creacion']
        extra_kwargs = {
            'password': {'write_only': True}
        }
    
    def get_nombre_completo(self, obj):
        """Retorna el nombre completo del usuario"""
        return obj.get_full_name()


class UsuarioCreateSerializer(serializers.ModelSerializer):
    """
    Serializer para crear usuarios
    """
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password2 = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
        label='Confirmar contraseña'
    )
    
    class Meta:
        model = Usuario
        fields = [
            'username', 'password', 'password2', 'email',
            'first_name', 'last_name', 'rol',
            'telefono', 'documento_identidad'
        ]
    
    def validate(self, attrs):
        """Validar que las contraseñas coincidan"""
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({
                "password": "Las contraseñas no coinciden."
            })
        return attrs
    
    def create(self, validated_data):
        """Crear usuario con contraseña encriptada"""
        validated_data.pop('password2')
        user = Usuario.objects.create_user(**validated_data)
        return user


class UsuarioUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer para actualizar usuarios
    """
    class Meta:
        model = Usuario
        fields = [
            'email', 'first_name', 'last_name', 'rol',
            'telefono', 'documento_identidad', 'activo'
        ]


class ChangePasswordSerializer(serializers.Serializer):
    """
    Serializer para cambiar contraseña
    """
    old_password = serializers.CharField(required=True, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True, validators=[validate_password])
    new_password2 = serializers.CharField(required=True, write_only=True)
    
    def validate(self, attrs):
        """Validar que las contraseñas nuevas coincidan"""
        if attrs['new_password'] != attrs['new_password2']:
            raise serializers.ValidationError({
                "new_password": "Las contraseñas nuevas no coinciden."
            })
        return attrs


class UsuarioPerfilSerializer(serializers.ModelSerializer):
    """
    Serializer para el perfil del usuario actual
    """
    rol_detalle = RolSerializer(source='rol', read_only=True)
    
    class Meta:
        model = Usuario
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'rol', 'rol_detalle', 'telefono', 'documento_identidad',
            'activo', 'date_joined'
        ]
        read_only_fields = ['username', 'date_joined', 'rol']
