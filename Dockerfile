# Dockerfile corregido para estructura con app/
FROM node:18-alpine

# Información del maintainer
LABEL maintainer="Kevin - DevFest 2024"
LABEL description="MVP Educativo UNI - Sistema educativo con IA"

# Crear directorio de trabajo
WORKDIR /usr/src/app

# Copiar package.json del backend (desde app/)
COPY app/package*.json ./

# Instalar dependencias del backend
RUN npm ci --only=production

# Copiar package.json del frontend (desde app/client/)
COPY app/client/package*.json ./client/

# Instalar dependencias del frontend
RUN cd client && npm ci --only=production

# Copiar todo el código fuente
COPY app/ ./

# Build del frontend para producción
RUN cd client && npm run build

# S-VIA: Install Cloud SQL Proxy para conexión segura (como root)
USER root
RUN wget https://dl.google.com/cloudsql/cloud_sql_proxy.linux.amd64 -O /usr/local/bin/cloud_sql_proxy && \
    chmod +x /usr/local/bin/cloud_sql_proxy

# Exponer puerto 8080 para Cloud Run
EXPOSE 8080

# Variables de entorno por defecto
ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0

# S-VIA: Variables de entorno para GCP
ENV GOOGLE_CLOUD_PROJECT=sv-ia-458405
ENV VERTEX_AI_LOCATION=us-central1
ENV SVIA_VERSION=2.0.0
ENV INCLUSIVE_MODE=true

# Crear usuario no-root para seguridad
RUN addgroup -g 1001 -S nodejs && \
    adduser -S appuser -u 1001 -G nodejs

# Cambiar permisos
RUN chown -R appuser:nodejs /usr/src/app
USER appuser

# S-VIA: Health check mejorado
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8080/api/health', (res) => { let data=''; res.on('data', chunk => data += chunk); res.on('end', () => { const health = JSON.parse(data); process.exit(health.status === 'healthy' ? 0 : 1) }) })"

# Comando de inicio
CMD ["npm", "start"]