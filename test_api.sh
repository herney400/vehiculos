#!/bin/bash

# ========================================
# Script de Pruebas de API
# Sistema de Inspecciones Vehiculares
# ========================================

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuración
BASE_URL="http://192.168.56.10:8000"
USERNAME="admin"
PASSWORD="admin"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Test de API - Inspecciones Vehiculares${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# ========================================
# 1. LOGIN
# ========================================
echo -e "${BLUE}1. LOGIN (Obtener token JWT)...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/users/auth/login/" \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"${USERNAME}\", \"password\": \"${PASSWORD}\"}")

# Extraer token (requiere jq, si no está instalado usa método alternativo)
if command -v jq &> /dev/null; then
    ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.access')
else
    # Método alternativo sin jq
    ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access":"[^"]*' | cut -d'"' -f4)
fi

if [ -z "$ACCESS_TOKEN" ] || [ "$ACCESS_TOKEN" == "null" ]; then
    echo -e "${RED}✗ Error al obtener token${NC}"
    echo "Respuesta: $LOGIN_RESPONSE"
    exit 1
else
    echo -e "${GREEN}✓ Token obtenido exitosamente${NC}"
    echo "Token: ${ACCESS_TOKEN:0:20}..."
fi

echo ""

# ========================================
# 2. LISTAR ROLES
# ========================================
echo -e "${BLUE}2. LISTAR ROLES...${NC}"
ROLES_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/roles/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "$ROLES_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$ROLES_RESPONSE"
echo ""

# ========================================
# 3. MI PERFIL
# ========================================
echo -e "${BLUE}3. VER MI PERFIL...${NC}"
PERFIL_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/usuarios/perfil/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "$PERFIL_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$PERFIL_RESPONSE"
echo ""

# ========================================
# 4. LISTAR SECTORES
# ========================================
echo -e "${BLUE}4. LISTAR SECTORES...${NC}"
SECTORES_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/fleet/sectores/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "$SECTORES_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$SECTORES_RESPONSE"
echo ""

# ========================================
# 5. CREAR SECTOR (si no existe)
# ========================================
echo -e "${BLUE}5. CREAR SECTOR DE PRUEBA...${NC}"
CREATE_SECTOR_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/fleet/sectores/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Sector Test",
    "descripcion": "Sector creado desde script de pruebas",
    "codigo": "TEST"
  }')

echo "$CREATE_SECTOR_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$CREATE_SECTOR_RESPONSE"
echo ""

# ========================================
# 6. LISTAR VEHÍCULOS
# ========================================
echo -e "${BLUE}6. LISTAR VEHÍCULOS...${NC}"
VEHICULOS_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/fleet/vehiculos/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "$VEHICULOS_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$VEHICULOS_RESPONSE"
echo ""

# ========================================
# 7. LISTAR PREGUNTAS DE VEHÍCULO
# ========================================
echo -e "${BLUE}7. LISTAR PREGUNTAS DE INSPECCIÓN...${NC}"
PREGUNTAS_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/inspections/preguntas/preguntas_vehiculo/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "$PREGUNTAS_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$PREGUNTAS_RESPONSE"
echo ""

# ========================================
# 8. MIS NOTIFICACIONES
# ========================================
echo -e "${BLUE}8. MIS NOTIFICACIONES...${NC}"
NOTIFICACIONES_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/notifications/notificaciones/mis_notificaciones/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "$NOTIFICACIONES_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$NOTIFICACIONES_RESPONSE"
echo ""

# ========================================
# 9. CONTADOR DE NOTIFICACIONES NO LEÍDAS
# ========================================
echo -e "${BLUE}9. CONTADOR NOTIFICACIONES NO LEÍDAS...${NC}"
CONTADOR_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/notifications/notificaciones/contador_no_leidas/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "$CONTADOR_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$CONTADOR_RESPONSE"
echo ""

# ========================================
# 10. ESTADÍSTICAS DE INSPECCIONES
# ========================================
echo -e "${BLUE}10. ESTADÍSTICAS DE INSPECCIONES...${NC}"
ESTADISTICAS_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/inspections/inspecciones/estadisticas/" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo "$ESTADISTICAS_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$ESTADISTICAS_RESPONSE"
echo ""

# ========================================
# RESUMEN
# ========================================
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  ✓ Tests Completados${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}URLs útiles:${NC}"
echo -e "  - Swagger UI: ${BASE_URL}/swagger/"
echo -e "  - Admin Django: ${BASE_URL}/admin/"
echo -e "  - ReDoc: ${BASE_URL}/redoc/"
echo ""
echo -e "${YELLOW}Token de acceso:${NC}"
echo -e "  ${ACCESS_TOKEN:0:50}..."
echo ""
echo -e "${GREEN}¡Prueba más endpoints en Swagger!${NC}"












