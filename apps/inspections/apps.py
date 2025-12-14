from django.apps import AppConfig


class InspectionsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.inspections'
    verbose_name = 'Sistema de Inspecciones'
    
    def ready(self):
        """Importar signals cuando la app esté lista"""
        import apps.inspections.signals












