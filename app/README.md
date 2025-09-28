# 🚀 S-VIA - Sistema Virtual de Inteligencia Adaptativa

**DevFest 2025 - Educación Inclusiva**

Una aplicación web moderna con **React + Node.js** especializada en **educación inclusiva** para estudiantes con necesidades especiales. Combina el branding de la **Universidad Nacional de Ingeniería (UNI)** con los colores de **Google** para crear una experiencia visual impactante y accesible.

## ✨ Características S-VIA

### 🎯 **Educación Inclusiva Especializada**
- 🧡 **Síndrome de Down**: Lenguaje simplificado, frases cortas, refuerzo positivo
- ⚡ **TDAH**: Contenido dinámico, gamificación, elementos interactivos
- 🔵 **Autismo**: Estructura predecible, lenguaje literal, rutinas claras
- 📖 **Dislexia**: Texto optimizado, espaciado amplio, fuentes amigables

### 🤖 **IA Adaptativa Avanzada**
- 🔐 **Sistema de autenticación** con detección automática de perfiles inclusivos
- 📊 **Dashboard adaptativo** que se transforma según las necesidades del usuario
- 🧠 **Tutor S-VIA** con prompting especializado por condición
- 📈 **Métricas inclusivas** para seguimiento de progreso adaptativo
- 🎨 **Interfaz adaptativa** con modos sensorial-amigable y alto contraste
- ⚡ **Animaciones controlables** según preferencias del usuario

## 🎯 Usuarios Demo

### 👥 **Usuarios Regulares**
| Rol | Email | Contraseña |
|-----|-------|------------|
| **Administrador** | admin@uni.edu.pe | admin123 |
| **Profesor** | profesor@uni.edu.pe | profesor123 |
| **Estudiante** | estudiante@uni.edu.pe | estudiante123 |

### 🌟 **Usuario Inclusivo (S-VIA)**
| Perfil | Email | Contraseña | Condición |
|--------|-------|------------|-----------|
| **María Inclusiva** | maria@inclusivo.edu.pe | maria123 | Síndrome de Down |

**Características del perfil inclusivo:**
- ✅ Adaptaciones automáticas activadas
- ✅ Modo sensorial amigable habilitado
- ✅ Texto grande y espaciado optimizado
- ✅ Prompting especializado para síndrome de Down
- ✅ Interfaz simplificada y colores suaves

## 🛠️ Tecnologías

### 🌐 **Backend**
- **Node.js** + Express
- **JWT** para autenticación
- **bcryptjs** para encriptación
- **CORS** y **Helmet** para seguridad

### 🎨 **Frontend**
- **React 18** con Hooks
- **React Router** para navegación
- **Framer Motion** para animaciones
- **Recharts** para visualizaciones
- **Lucide React** para iconos
- **Axios** para HTTP requests

### ☁️ **Google Cloud Platform**
- **Cloud Run** - Hosting escalable
- **Cloud SQL** - Base de datos MySQL
- **Vertex AI** - IA generativa real
- **Secret Manager** - Gestión segura de secretos
- **Cloud Storage** - Almacenamiento de assets
- **Cloud Monitoring** - Health checks y métricas

## 📋 Proyecto GCP

- **Correo propietario:** lianpinto2416@gmail.com  
- **Proyecto GCP:** sv-ia-458405  
- **Región Cloud Run:** southamerica-west1  
- **Bucket de almacenamiento:** mi-bucket-mvp-kevin  
- **Imagen Docker destino:** gcr.io/sv-ia-458405/mvp-educativo:latest  

## 🚀 Desarrollo Local

### Prerrequisitos
- **Node.js 18+** (requerido)
- **npm** (incluido con Node.js)
- **Docker** (opcional, para contenedores)
- **Google Cloud CLI** (para despliegue)
- **Terraform** (para infraestructura)

### Instalación Rápida

1. **Setup automático (recomendado):**
```bash
npm run setup
```

2. **Instalación manual:**
```bash
# Instalar dependencias del servidor
npm install

# Instalar dependencias del cliente
cd client && npm install && cd ..

# Crear archivo de configuración
cp .env.example .env
```

### Ejecutar la Aplicación

```bash
# Desarrollo (frontend + backend simultáneamente)
npm run dev

# Solo backend (API)
npm run server

# Solo frontend (requiere backend ejecutándose)
npm run client

# Producción
npm start
```

### URLs de Desarrollo
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8080
- **Health Check:** http://localhost:8080/api/health

### Verificar Instalación
```bash
# Ejecutar pruebas automáticas básicas
npm test

# Pruebas específicas S-VIA
npm run test:svia

# Pruebas finales con servicios GCP
npm run test:final

# Verificar salud del servidor
npm run health

# Verificar que S-VIA está listo para DevFest
npm run svia:ready
```

## 🏗️ Infraestructura con Terraform

### Setup de Terraform

1. **Despliegue automático (recomendado):**
```bash
npm run infra:deploy
```

2. **Comandos manuales:**
```bash
# Inicializar Terraform
npm run infra:init

# Ver plan de cambios
npm run infra:plan

# Aplicar cambios
npm run infra:apply

# Destruir recursos (cuidado!)
npm run infra:destroy
```

### Recursos Creados
- **Cloud Run Service** (mvp-educativo)
- **Cloud Storage Bucket** (para assets)
- **Service Account** (con permisos limitados)
- **APIs habilitadas** (Cloud Run, Vertex AI, Storage)

## 🐳 Docker & Despliegue

### Construcción Local
```bash
# Construir la imagen
npm run docker:build

# Ejecutar localmente
docker run -p 8080:8080 gcr.io/sv-ia-458405/mvp-educativo:latest
```

### Despliegue Completo

1. **Autenticarse:**
```bash
gcloud auth activate-service-account --key-file=sv-ia-458405-070d5de4a14f.json
gcloud config set project sv-ia-458405
```

2. **Desplegar infraestructura:**
```bash
npm run infra:deploy
```

3. **Construir y desplegar aplicación:**
```bash
npm run docker:build
npm run docker:push
npm run deploy
```

### Scripts de Despliegue
```bash
# Construir imagen Docker
npm run docker:build

# Subir imagen a GCR
npm run docker:push

# Actualizar Cloud Run
npm run deploy
```

## 🎨 Paleta de Colores

### Colores UNI
- **Rojo Principal:** `#C41E3A`
- **Rojo Oscuro:** `#A01729`
- **Rojo Claro:** `#E8394F`

### Colores Google
- **Azul:** `#4285F4`
- **Rojo:** `#EA4335`
- **Amarillo:** `#FBBC04`
- **Verde:** `#34A853`

## 📊 Estructura del Dashboard

### Métricas Principales
- **Estudiantes Activos:** 1,247 (+12%)
- **Proyectos en Curso:** 89 (+8%)
- **Cursos Completados:** 156 (+15%)
- **Interacciones IA:** 3,421 (+25%)

### Visualizaciones
- **Gráfico de líneas:** Progreso mensual
- **Gráfico circular:** Distribución de cursos
- **Gráfico de barras:** Rendimiento por mes
- **Feed de actividad:** Actividades recientes

## 🔮 Futuras Integraciones

### Vertex AI Ready
La aplicación está preparada para integrar:
- **Traducción automática** de contenido
- **Embeddings** para búsqueda semántica
- **RAG (Retrieval Augmented Generation)** para chatbots educativos
- **Análisis de sentimientos** en feedback de estudiantes

### Estructura preparada:
```javascript
// Ejemplo de integración futura
const vertexAI = {
  translate: async (text, targetLang) => { /* ... */ },
  generateEmbeddings: async (content) => { /* ... */ },
  ragQuery: async (question, context) => { /* ... */ }
};
```

## 🏗️ Arquitectura

```
app/
├── server.js              # Servidor Express
├── package.json           # Dependencias del servidor
├── Dockerfile            # Configuración Docker
├── client/               # Aplicación React
│   ├── src/
│   │   ├── components/   # Componentes React
│   │   ├── App.js       # Componente principal
│   │   └── index.js     # Punto de entrada
│   └── package.json     # Dependencias del cliente
└── README.md            # Esta documentación
```

## 🎯 DevFest 2024

Este MVP está diseñado específicamente para impresionar en el **DevFest 2024**, demostrando:

- ✅ **Desarrollo Full-Stack** moderno
- ✅ **Integración con Google Cloud**
- ✅ **Diseño UX/UI** profesional
- ✅ **Preparación para IA** con Vertex AI
- ✅ **Escalabilidad** en Cloud Run
- ✅ **Mejores prácticas** de desarrollo

---

**Desarrollado con ❤️ para DevFest 2024**  
*Universidad Nacional de Ingeniería × Google Cloud*
