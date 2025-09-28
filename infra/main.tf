 
terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = "sv-ia-458405"
  region  = "southamerica-west1"
}

# Ejemplo: bucket de Storage
resource "google_storage_bucket" "bucket_prueba" {
  name     = "mi-bucket-mvp-kevin"
  location = "SOUTHAMERICA-WEST1"
}

# Ejemplo: Cloud Run vacío (luego subes tu Docker)
resource "google_cloud_run_service" "mvp_service" {
  name     = "mvp-educativo"
  location = "southamerica-west1"

  template {
    spec {
      containers {
        image = "gcr.io/sv-ia-458405/mvp-educativo:latest"
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }
}
