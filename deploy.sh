#!/bin/bash

# ========================================
# Script de Despliegue Automático
# Sistema de Inspecciones Vehiculares
# ========================================

set -e  # Detener si hay error

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Iniciando Despliegue${NC}"
echo -e "${GREEN}========================================${NC}"

# Variables
PROJECT_DIR="/home/inspecciones/proyecto"
VENV_DIR="$PROJECT_DIR/venv"
LOG_DIR="$PROJECT_DIR/logs"

# 1. Verificar que estamos en el directorio correcto
cd $PROJECT_DIR || exit

# 2. Activar entorno virtual
echo -e "${YELLOW}Activando entorno virtual...${NC}"
source $VENV_DIR/bin/activate

# 3. Git pull (si estás usando git)
echo -e "${YELLOW}Obteniendo últimos cambios...${NC}"
git pull origin main  # Cambia 'main' por tu rama

# 4. Instalar/actualizar dependencias
echo -e "${YELLOW}Instalando dependencias...${NC}"
pip install -r requirements.txt --upgrade

# 5. Aplicar migraciones
echo -e "${YELLOW}Aplicando migraciones...${NC}"
python manage.py makemigrations
python manage.py migrate --noinput

# 6. Recolectar archivos estáticos
echo -e "${YELLOW}Recolectando archivos estáticos...${NC}"
python manage.py collectstatic --noinput --clear

# 7. Verificar sistema
echo -e "${YELLOW}Verificando configuración...${NC}"
python manage.py check --deploy

# 8. Reiniciar Gunicorn
echo -e "${YELLOW}Reiniciando Gunicorn...${NC}"
sudo systemctl restart inspecciones

# 9. Reiniciar Nginx
echo -e "${YELLOW}Reiniciando Nginx...${NC}"
sudo systemctl restart nginx

# 10. Verificar servicios
echo -e "${YELLOW}Verificando servicios...${NC}"
sleep 2

if sudo systemctl is-active --quiet inspecciones; then
    echo -e "${GREEN}✓ Gunicorn está corriendo${NC}"
else
    echo -e "${RED}✗ ERROR: Gunicorn no está corriendo${NC}"
    sudo journalctl -u inspecciones -n 50
    exit 1
fi

if sudo systemctl is-active --quiet nginx; then
    echo -e "${GREEN}✓ Nginx está corriendo${NC}"
else
    echo -e "${RED}✗ ERROR: Nginx no está corriendo${NC}"
    exit 1
fi

# 11. Crear backup de base de datos
echo -e "${YELLOW}Creando backup de base de datos...${NC}"
BACKUP_FILE="$PROJECT_DIR/backups/backup_$(date +%Y%m%d_%H%M%S).sql"
mkdir -p $PROJECT_DIR/backups
pg_dump -U inspecciones_user inspecciones_prod > $BACKUP_FILE
echo -e "${GREEN}✓ Backup creado: $BACKUP_FILE${NC}"

# 12. Limpiar backups antiguos (mantener últimos 7 días)
find $PROJECT_DIR/backups -name "backup_*.sql" -mtime +7 -delete

# 13. Resultado final
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  ✓ Despliegue Completado Exitosamente${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "Estado de servicios:"
echo -e "  Gunicorn: ${GREEN}$(sudo systemctl is-active inspecciones)${NC}"
echo -e "  Nginx: ${GREEN}$(sudo systemctl is-active nginx)${NC}"
echo -e "  PostgreSQL: ${GREEN}$(sudo systemctl is-active postgresql)${NC}"
echo ""
echo -e "Logs disponibles en:"
echo -e "  ${YELLOW}$LOG_DIR/gunicorn-error.log${NC}"
echo -e "  ${YELLOW}$LOG_DIR/gunicorn-access.log${NC}"
echo -e "  ${YELLOW}/var/log/nginx/error.log${NC}"
echo ""
echo -e "${GREEN}¡Aplicación desplegada con éxito!${NC}"












