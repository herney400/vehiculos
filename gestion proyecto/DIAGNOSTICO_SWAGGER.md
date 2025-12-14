# 🔍 Diagnóstico de Error en Swagger

## Paso 1: Verificar el error exacto

Ejecuta estos comandos en tu VM:

```bash
vagrant ssh app
cd /vagrant
source /home/vagrant/venv/bin/activate

# Detener el servidor si está corriendo (Ctrl+C)

# Iniciar el servidor y ver los logs
python manage.py runserver 0.0.0.0:8000
```

Luego, desde tu navegador, intenta acceder a:
- http://192.168.56.10:8000/swagger/

**Copia el error completo que aparece en la terminal** (donde está corriendo el servidor) y pégalo aquí.

---

## Paso 2: Verificar que las apps están correctamente instaladas

```bash
python manage.py check
```

**¿Qué responde?** Debería decir "System check identified no issues"

---

## Paso 3: Verificar las migraciones

```bash
python manage.py showmigrations
```

**¿Todas las apps tienen migraciones aplicadas (marcadas con [X])?**

---

## Paso 4: Probar importaciones directamente

```bash
python manage.py shell
```

Luego ejecuta:
```python
from apps.users import views as user_views
from apps.fleet import views as fleet_views
from apps.inspections import views as inspection_views
from apps.notifications import views as notification_views
print("Todas las importaciones funcionan correctamente")
```

**¿Aparece algún error?** Si sí, cópialo completo.

---

## Posibles Causas del Error

1. **Importación circular**: Algún serializer importa un modelo que a su vez importa el serializer
2. **Modelo o campo no encontrado**: Algún serializer hace referencia a un campo que no existe
3. **Falta reiniciar el servidor**: Los cambios de código no se reflejaron
4. **Error en algún ViewSet**: Un método está mal definido

---

## Solución Rápida (si nada funciona)

Intenta acceder directamente a la API sin Swagger para verificar que funciona:

```bash
curl http://192.168.56.10:8000/api/users/roles/
```

Si esto funciona, el problema está específicamente en la generación del esquema de Swagger.

---

**Por favor, ejecuta estos pasos y compárteme los resultados para poder ayudarte mejor.**












