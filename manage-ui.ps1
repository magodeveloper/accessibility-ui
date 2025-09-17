#!/usr/bin/env pwsh

# ==============================================
# Script de gestión Docker para accessibility-ui
# ==============================================

param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("dev", "prod", "build", "stop", "clean", "logs", "health")]
    [string]$Command,
    
    [switch]$Detached,
    [switch]$Force,
    [string]$Service = ""
)

# Colores para output
$Green = "`e[32m"
$Yellow = "`e[33m"
$Red = "`e[31m"
$Blue = "`e[34m"
$Reset = "`e[0m"

function Write-ColorOutput {
    param($Message, $Color = $Reset)
    Write-Host "$Color$Message$Reset"
}

function Show-Help {
    Write-ColorOutput "🐳 Docker Management Script para accessibility-ui" $Blue
    Write-ColorOutput ""
    Write-ColorOutput "COMANDOS DISPONIBLES:" $Yellow
    Write-ColorOutput "  dev     - Iniciar en modo desarrollo"
    Write-ColorOutput "  prod    - Iniciar en modo producción"
    Write-ColorOutput "  build   - Construir imágenes"
    Write-ColorOutput "  stop    - Detener servicios"
    Write-ColorOutput "  clean   - Limpiar contenedores e imágenes"
    Write-ColorOutput "  logs    - Ver logs de servicios"
    Write-ColorOutput "  health  - Verificar estado de servicios"
    Write-ColorOutput ""
    Write-ColorOutput "OPCIONES:" $Yellow
    Write-ColorOutput "  -Detached    Ejecutar en segundo plano"
    Write-ColorOutput "  -Force       Forzar recreación de contenedores"
    Write-ColorOutput "  -Service     Especificar servicio específico"
    Write-ColorOutput ""
    Write-ColorOutput "EJEMPLOS:" $Green
    Write-ColorOutput "  .\manage-ui.ps1 dev"
    Write-ColorOutput "  .\manage-ui.ps1 prod -Detached"
    Write-ColorOutput "  .\manage-ui.ps1 logs -Service accessibility-ui-dev"
}

switch ($Command) {
    "dev" {
        Write-ColorOutput "🚀 Iniciando accessibility-ui en modo DESARROLLO..." $Green
        
        $dockerArgs = @("up")
        if ($Detached) { $dockerArgs += "-d" }
        if ($Force) { $dockerArgs += "--force-recreate" }
        $dockerArgs += "-f", "docker-compose.dev.yml"
        
        & docker-compose @dockerArgs
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Desarrollo iniciado correctamente" $Green
            Write-ColorOutput "🌐 Frontend: http://localhost:3000" $Blue
            Write-ColorOutput "📊 HMR: ws://localhost:24678" $Blue
        }
    }
    
    "prod" {
        Write-ColorOutput "🚀 Iniciando accessibility-ui en modo PRODUCCIÓN..." $Green
        
        $dockerArgs = @("up")
        if ($Detached) { $dockerArgs += "-d" }
        if ($Force) { $dockerArgs += "--force-recreate" }
        
        & docker-compose @dockerArgs
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Producción iniciada correctamente" $Green
            Write-ColorOutput "🌐 Frontend: http://localhost:3000" $Blue
        }
    }
    
    "build" {
        Write-ColorOutput "🔨 Construyendo imágenes Docker..." $Yellow
        
        # Build development
        Write-ColorOutput "📦 Construyendo imagen de desarrollo..." $Blue
        docker-compose -f docker-compose.dev.yml build --no-cache
        
        # Build production
        Write-ColorOutput "📦 Construyendo imagen de producción..." $Blue
        docker-compose build --no-cache
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Imágenes construidas correctamente" $Green
        }
    }
    
    "stop" {
        Write-ColorOutput "🛑 Deteniendo servicios..." $Yellow
        
        docker-compose down
        docker-compose -f docker-compose.dev.yml down
        
        Write-ColorOutput "✅ Servicios detenidos" $Green
    }
    
    "clean" {
        Write-ColorOutput "🧹 Limpiando contenedores e imágenes..." $Red
        
        if ($Force) {
            # Detener todo
            docker-compose down --rmi all --volumes --remove-orphans
            docker-compose -f docker-compose.dev.yml down --rmi all --volumes --remove-orphans
            
            # Limpiar imágenes de accessibility-ui
            docker images | Select-String "accessibility-ui" | ForEach-Object {
                $imageId = ($_ -split '\s+')[2]
                docker rmi $imageId --force
            }
            
            # Limpiar volúmenes no utilizados
            docker volume prune --force
            
            Write-ColorOutput "✅ Limpieza completa realizada" $Green
        }
        else {
            Write-ColorOutput "⚠️  Usa -Force para confirmar la limpieza completa" $Yellow
        }
    }
    
    "logs" {
        Write-ColorOutput "📋 Mostrando logs..." $Blue
        
        if ($Service) {
            docker-compose logs -f $Service
        }
        else {
            docker-compose logs -f
        }
    }
    
    "health" {
        Write-ColorOutput "🏥 Verificando estado de servicios..." $Blue
        
        # Verificar contenedores
        $containers = docker ps --filter "name=accessibility-ui" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
        
        if ($containers) {
            Write-ColorOutput "📊 CONTENEDORES ACTIVOS:" $Green
            Write-Output $containers
            
            # Health checks específicos
            Write-ColorOutput "🔍 HEALTH CHECKS:" $Blue
            
            # Verificar desarrollo (puerto 3000)
            try {
                $null = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -UseBasicParsing
                Write-ColorOutput "✅ Frontend Dev (3000): OK" $Green
            }
            catch {
                Write-ColorOutput "❌ Frontend Dev (3000): No disponible" $Red
            }
        }
        else {
            Write-ColorOutput "❌ No hay contenedores de accessibility-ui ejecutándose" $Red
        }
    }
    
    default {
        Show-Help
    }
}

if ($Command -eq "help" -or $Command -eq "-h" -or $Command -eq "--help") {
    Show-Help
}
