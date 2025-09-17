# ==============================================
# Dockerfile para accessibility-ui
# React + Vite + TypeScript frontend application
# ==============================================

# Utilizar imagen base oficial de Node.js con Alpine para menor tamaño
FROM node:20-alpine AS base

# Información del maintainer
LABEL maintainer="Fredy Geovanny Camacho León"
LABEL description="Frontend React application for accessibility analysis"
LABEL version="1.0.0"

# Establecer directorio de trabajo
WORKDIR /app

# Instalar dependencias del sistema necesarias para Alpine
RUN apk add --no-cache \
    git \
    curl \
    bash

# ==============================================
# STAGE 1: Dependencies
# ==============================================
FROM base AS deps

# Copiar archivos de configuración de dependencias
COPY package*.json ./
COPY yarn.lock* ./

# Instalar dependencias con cache optimizado
RUN --mount=type=cache,target=/root/.npm \
    npm ci --only=production --frozen-lockfile

# ==============================================
# STAGE 2: Development Dependencies
# ==============================================
FROM base AS dev-deps

# Copiar archivos de configuración
COPY package*.json ./
COPY yarn.lock* ./

# Instalar todas las dependencias (dev + prod)
RUN --mount=type=cache,target=/root/.npm \
    npm ci --frozen-lockfile

# ==============================================
# STAGE 3: Builder
# ==============================================
FROM dev-deps AS builder

# Variables de entorno para el build
ARG NODE_ENV=production
ARG VITE_APP_VERSION=1.0.0
ARG VITE_GATEWAY_URL=http://localhost:8100

ENV NODE_ENV=${NODE_ENV}
ENV VITE_APP_VERSION=${VITE_APP_VERSION}
ENV VITE_GATEWAY_URL=${VITE_GATEWAY_URL}

# Copiar código fuente
COPY . .

# Build de la aplicación
RUN npm run build

# ==============================================
# STAGE 4: Production
# ==============================================
FROM nginx:1.25-alpine AS production

# Instalar curl para health checks
RUN apk add --no-cache curl

# Copiar archivos compilados desde el builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Crear configuración personalizada de Nginx
COPY <<EOF /etc/nginx/conf.d/default.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;
    
    # Configuración para SPA (Single Page Application)
    location / {
        try_files \$uri \$uri/ /index.html;
        
        # Headers de seguridad
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    }
    
    # Configuración para archivos estáticos
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Proxy para API calls (opcional, si se necesita)
    location /api/ {
        proxy_pass http://accessibility-gateway:8100;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    
    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
EOF

# Exponer puerto
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/health || exit 1

# Comando por defecto
CMD ["nginx", "-g", "daemon off;"]

# ==============================================
# STAGE 5: Development
# ==============================================
FROM dev-deps AS development

# Variables de entorno para desarrollo
ENV NODE_ENV=development

# Exponer puerto de desarrollo
EXPOSE 3000
EXPOSE 24678

# Comando para desarrollo
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
