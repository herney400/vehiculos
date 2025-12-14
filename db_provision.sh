#!/bin/bash

# La IP de la VM de la app se pasa como el primer argumento
APP_SERVER_IP=$1

echo "🐘 Aprovisionando el Servidor de Base de Datos (db)..."

# Actualizar paquetes
apt-get update -y > /dev/null

# Instalar PostgreSQL
apt-get install -y postgresql postgresql-contrib

# --- Configuración de la Base de Datos ---
DB_NAME="inspecciones_db"
DB_USER="vagrant"
DB_PASS="vagrant"

echo "🔧 Creando usuario y base de datos..."
sudo -u postgres psql -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASS';"
sudo -u postgres psql -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"

# --- Configuración de Red de PostgreSQL ---
PG_CONF="/etc/postgresql/14/main/postgresql.conf"
PG_HBA="/etc/postgresql/14/main/pg_hba.conf"

echo "🔌 Configurando la red de PostgreSQL..."

# 1. Editar postgresql.conf para escuchar en todas las IPs
sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/" $PG_CONF

# 2. Editar pg_hba.conf para permitir que la VM 'app' se conecte
echo "host    $DB_NAME    $DB_USER    $APP_SERVER_IP/32    md5" >> $PG_HBA

# Reiniciar PostgreSQL para aplicar todos los cambios
systemctl restart postgresql

echo "-----------------------------------------------------"
echo "✅ ¡Servidor de Base de Datos listo!"
echo "IP: 192.168.56.11"
echo "Solo acepta conexiones desde: $APP_SERVER_IP"
echo "-----------------------------------------------------"