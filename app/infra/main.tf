# Configuración del proveedor de Google Cloud
terraform {
  required_version = ">= 1.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

# Variables
variable "project_id" {
  description = "ID del proyecto de Google Cloud"
  type        = string
  default     = "sv-ia-458405"
}

variable "region" {
  description = "Región de Google Cloud"
  type        = string
  default     = "southamerica-west1"
}

variable "app_name" {
  description = "Nombre de la aplicación"
  type        = string
  default     = "mvp-educativo"
}

# Configuración del proveedor
provider "google" {
  project = var.project_id
  region  = var.region
}

# Habilitar APIs necesarias
resource "google_project_service" "cloud_run_api" {
  service = "run.googleapis.com"
  
  disable_dependent_services = true
}

resource "google_project_service" "container_registry_api" {
  service = "containerregistry.googleapis.com"
  
  disable_dependent_services = true
}

resource "google_project_service" "vertex_ai_api" {
  service = "aiplatform.googleapis.com"
  
  disable_dependent_services = true
}

resource "google_project_service" "cloud_storage_api" {
  service = "storage.googleapis.com"
  
  disable_dependent_services = true
}

# Bucket de Cloud Storage para assets y datos
resource "google_storage_bucket" "mvp_bucket" {
  name     = "${var.project_id}-${var.app_name}-storage"
  location = var.region
  
  uniform_bucket_level_access = true
  
  versioning {
    enabled = true
  }
  
  lifecycle_rule {
    condition {
      age = 30
    }
    action {
      type = "Delete"
    }
  }
  
  labels = {
    environment = "devfest"
    project     = "mvp-educativo"
    managed_by  = "terraform"
  }
}

# IAM para el bucket
resource "google_storage_bucket_iam_member" "bucket_admin" {
  bucket = google_storage_bucket.mvp_bucket.name
  role   = "roles/storage.admin"
  member = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# Service Account para Cloud Run
resource "google_service_account" "cloud_run_sa" {
  account_id   = "${var.app_name}-cloud-run"
  display_name = "MVP Educativo Cloud Run Service Account"
  description  = "Service Account para la aplicación MVP Educativo en Cloud Run"
}

# IAM roles para el Service Account
resource "google_project_iam_member" "cloud_run_vertex_ai" {
  project = var.project_id
  role    = "roles/aiplatform.user"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

resource "google_project_iam_member" "cloud_run_storage" {
  project = var.project_id
  role    = "roles/storage.objectAdmin"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# Cloud Run Service
resource "google_cloud_run_service" "mvp_educativo" {
  name     = var.app_name
  location = var.region
  
  template {
    spec {
      service_account_name = google_service_account.cloud_run_sa.email
      
      containers {
        image = "gcr.io/${var.project_id}/${var.app_name}:latest"
        
        ports {
          container_port = 8080
        }
        
        env {
          name  = "NODE_ENV"
          value = "production"
        }
        
        env {
          name  = "GOOGLE_CLOUD_PROJECT_ID"
          value = var.project_id
        }
        
        env {
          name  = "GOOGLE_CLOUD_REGION"
          value = var.region
        }
        
        env {
          name  = "STORAGE_BUCKET"
          value = google_storage_bucket.mvp_bucket.name
        }
        
        resources {
          limits = {
            cpu    = "1000m"
            memory = "512Mi"
          }
        }
      }
    }
    
    metadata {
      annotations = {
        "autoscaling.knative.dev/maxScale" = "10"
        "run.googleapis.com/client-name"   = "terraform"
      }
      
      labels = {
        environment = "devfest"
        project     = "mvp-educativo"
        managed_by  = "terraform"
      }
    }
  }
  
  traffic {
    percent         = 100
    latest_revision = true
  }
  
  depends_on = [google_project_service.cloud_run_api]
}

# IAM para permitir acceso público a Cloud Run
resource "google_cloud_run_service_iam_member" "public_access" {
  service  = google_cloud_run_service.mvp_educativo.name
  location = google_cloud_run_service.mvp_educativo.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# Outputs
output "cloud_run_url" {
  description = "URL del servicio Cloud Run"
  value       = google_cloud_run_service.mvp_educativo.status[0].url
}

output "storage_bucket_name" {
  description = "Nombre del bucket de Cloud Storage"
  value       = google_storage_bucket.mvp_bucket.name
}

output "service_account_email" {
  description = "Email del Service Account"
  value       = google_service_account.cloud_run_sa.email
}

output "project_id" {
  description = "ID del proyecto"
  value       = var.project_id
}

output "region" {
  description = "Región configurada"
  value       = var.region
}

# S-VIA: Recursos adicionales para servicios GCP completos

# Cloud SQL instance para S-VIA
resource "google_sql_database_instance" "s_via_db" {
  name             = "s-via-db"
  database_version = "MYSQL_8_0"
  region          = var.region
  
  settings {
    tier = "db-f1-micro"
    disk_size = 20
    disk_type = "PD_SSD"
    
    backup_configuration {
      enabled = true
      start_time = "03:00"
    }
    
    ip_configuration {
      ipv4_enabled = true
      authorized_networks {
        name  = "all"
        value = "0.0.0.0/0"
      }
    }
  }
  
  deletion_protection = false
  
  depends_on = [google_project_service.cloud_sql_api]
}

# Database para S-VIA
resource "google_sql_database" "svia" {
  name     = "svia"
  instance = google_sql_database_instance.s_via_db.name
}

# Usuario de base de datos
resource "google_sql_user" "svia_user" {
  name     = "svia"
  instance = google_sql_database_instance.s_via_db.name
  password = "svia-secure-password-2024"
}

# Secret Manager para JWT
resource "google_secret_manager_secret" "jwt_secret" {
  secret_id = "jwt-secret"
  
  replication {
    automatic = true
  }
}

resource "google_secret_manager_secret_version" "jwt_secret" {
  secret      = google_secret_manager_secret.jwt_secret.id
  secret_data = "svia-secure-jwt-key-devfest-2024"
}

# Secret Manager para DB password
resource "google_secret_manager_secret" "db_password" {
  secret_id = "db-password"
  
  replication {
    automatic = true
  }
}

resource "google_secret_manager_secret_version" "db_password" {
  secret      = google_secret_manager_secret.db_password.id
  secret_data = "svia-secure-password-2024"
}

# APIs adicionales necesarias
resource "google_project_service" "vertex_ai_api" {
  service = "aiplatform.googleapis.com"
  
  disable_dependent_services = true
}

resource "google_project_service" "secret_manager_api" {
  service = "secretmanager.googleapis.com"
  
  disable_dependent_services = true
}

resource "google_project_service" "cloud_sql_api" {
  service = "sqladmin.googleapis.com"
  
  disable_dependent_services = true
}

resource "google_project_service" "monitoring_api" {
  service = "monitoring.googleapis.com"
  
  disable_dependent_services = true
}

# IAM adicional para Secret Manager
resource "google_project_iam_member" "cloud_run_secret_manager" {
  project = var.project_id
  role    = "roles/secretmanager.secretAccessor"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# IAM para Cloud SQL
resource "google_project_iam_member" "cloud_run_sql_client" {
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# Actualizar Cloud Run con variables de entorno adicionales
resource "google_cloud_run_service" "mvp_educativo_updated" {
  name     = "${var.app_name}-svia"
  location = var.region
  
  template {
    spec {
      service_account_name = google_service_account.cloud_run_sa.email
      
      containers {
        image = "gcr.io/${var.project_id}/${var.app_name}:latest"
        
        ports {
          container_port = 8080
        }
        
        env {
          name  = "NODE_ENV"
          value = "production"
        }
        
        env {
          name  = "GOOGLE_CLOUD_PROJECT"
          value = var.project_id
        }
        
        env {
          name  = "VERTEX_AI_LOCATION"
          value = "us-central1"
        }
        
        env {
          name  = "DB_HOST"
          value = google_sql_database_instance.s_via_db.ip_address.0.ip_address
        }
        
        env {
          name  = "DB_NAME"
          value = google_sql_database.svia.name
        }
        
        env {
          name  = "DB_USER"
          value = google_sql_user.svia_user.name
        }
        
        env {
          name  = "INSTANCE_CONNECTION_NAME"
          value = google_sql_database_instance.s_via_db.connection_name
        }
        
        env {
          name  = "SVIA_VERSION"
          value = "2.0.0"
        }
        
        env {
          name  = "INCLUSIVE_MODE"
          value = "true"
        }
        
        resources {
          limits = {
            cpu    = "1000m"
            memory = "1Gi"
          }
        }
      }
    }
    
    metadata {
      annotations = {
        "autoscaling.knative.dev/maxScale" = "10"
        "run.googleapis.com/client-name"   = "terraform"
        "run.googleapis.com/cloudsql-instances" = google_sql_database_instance.s_via_db.connection_name
      }
      
      labels = {
        environment = "devfest"
        project     = "s-via"
        managed_by  = "terraform"
        version     = "2.0.0"
      }
    }
  }
  
  traffic {
    percent         = 100
    latest_revision = true
  }
  
  depends_on = [
    google_project_service.cloud_run_api,
    google_sql_database_instance.s_via_db
  ]
}

# Outputs adicionales
output "cloud_sql_connection_name" {
  description = "Nombre de conexión de Cloud SQL"
  value       = google_sql_database_instance.s_via_db.connection_name
}

output "cloud_sql_ip" {
  description = "IP de Cloud SQL"
  value       = google_sql_database_instance.s_via_db.ip_address.0.ip_address
}

output "secret_manager_secrets" {
  description = "Secrets creados en Secret Manager"
  value = [
    google_secret_manager_secret.jwt_secret.secret_id,
    google_secret_manager_secret.db_password.secret_id
  ]
}

output "svia_cloud_run_url" {
  description = "URL del servicio S-VIA en Cloud Run"
  value       = google_cloud_run_service.mvp_educativo_updated.status[0].url
}