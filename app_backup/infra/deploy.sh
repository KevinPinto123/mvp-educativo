#!/bin/bash

# Script de despliegue de infraestructura para MVP Educativo DevFest 2024
set -e

echo "🚀 Desplegando infraestructura MVP Educativo con Terraform..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para logging
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Verificar que estamos en el directorio correcto
if [ ! -f "main.tf" ]; then
    error "No se encontró main.tf. Ejecuta este script desde el directorio infra/"
fi

# Verificar que gcloud está instalado y autenticado
if ! command -v gcloud &> /dev/null; then
    error "gcloud CLI no está instalado. Instálalo desde: https://cloud.google.com/sdk/docs/install"
fi

# Verificar que terraform está instalado
if ! command -v terraform &> /dev/null; then
    error "Terraform no está instalado. Instálalo desde: https://www.terraform.io/downloads"
fi

# Verificar autenticación de gcloud
log "Verificando autenticación de gcloud..."
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q .; then
    warning "No hay cuentas activas en gcloud. Autenticándose..."
    gcloud auth login
fi

# Configurar el proyecto
PROJECT_ID="sv-ia-458405"
log "Configurando proyecto: $PROJECT_ID"
gcloud config set project $PROJECT_ID

# Crear archivo terraform.tfvars si no existe
if [ ! -f "terraform.tfvars" ]; then
    log "Creando terraform.tfvars desde el ejemplo..."
    cp terraform.tfvars.example terraform.tfvars
    warning "Revisa y ajusta terraform.tfvars según tus necesidades"
fi

# Inicializar Terraform
log "Inicializando Terraform..."
terraform init

# Validar configuración
log "Validando configuración de Terraform..."
terraform validate

# Mostrar plan
log "Generando plan de Terraform..."
terraform plan -out=terraform.tfplan

# Confirmar aplicación
echo ""
read -p "¿Deseas aplicar estos cambios? (y/N): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    log "Aplicando cambios de Terraform..."
    terraform apply terraform.tfplan
    
    success "¡Infraestructura desplegada exitosamente!"
    
    # Mostrar outputs importantes
    echo ""
    log "Información importante:"
    echo "Cloud Run URL: $(terraform output -raw cloud_run_url)"
    echo "Storage Bucket: $(terraform output -raw storage_bucket_name)"
    echo "Service Account: $(terraform output -raw service_account_email)"
    
    # Limpiar plan
    rm -f terraform.tfplan
    
    echo ""
    success "🎉 ¡Listo para DevFest 2024!"
    echo "Ahora puedes desplegar tu aplicación con:"
    echo "  cd .."
    echo "  npm run docker:build"
    echo "  npm run docker:push"
    echo "  npm run deploy"
    
else
    log "Operación cancelada por el usuario"
    rm -f terraform.tfplan
fi