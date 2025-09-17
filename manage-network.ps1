#!/usr/bin/env pwsh

# ==============================================
# Script de gestión de red accessibility-network
# ==============================================

param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("create", "remove", "inspect", "list", "test")]
    [string]$Action,
    
    [switch]$Force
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

function Test-NetworkExists {
    $networks = docker network ls --format "{{.Name}}" 2>$null
    return $networks -contains "accessibility-network"
}

function Show-NetworkDetails {
    if (Test-NetworkExists) {
        Write-ColorOutput "📊 DETALLES DE LA RED accessibility-network:" $Blue
        docker network inspect accessibility-network --format "{{json .}}" | ConvertFrom-Json | Format-List
        
        Write-ColorOutput "🔗 CONTENEDORES CONECTADOS:" $Blue
        docker network inspect accessibility-network --format "{{range .Containers}}{{.Name}} ({{.IPv4Address}}){{println}}{{end}}"
    }
    else {
        Write-ColorOutput "❌ La red accessibility-network no existe" $Red
    }
}

switch ($Action) {
    "create" {
        Write-ColorOutput "🌐 Creando red accessibility-network..." $Blue
        
        if (Test-NetworkExists) {
            if ($Force) {
                Write-ColorOutput "⚠️  La red ya existe. Eliminando y recreando..." $Yellow
                docker network rm accessibility-network 2>$null
            }
            else {
                Write-ColorOutput "✅ La red accessibility-network ya existe" $Green
                Show-NetworkDetails
                exit 0
            }
        }
        
        # Crear la red con configuración optimizada
        $result = docker network create `
            --driver bridge `
            --subnet=172.20.0.0/16 `
            --ip-range=172.20.240.0/20 `
            --gateway=172.20.0.1 `
            --opt com.docker.network.bridge.enable_icc=true `
            --opt com.docker.network.bridge.enable_ip_masquerade=true `
            --opt com.docker.network.bridge.host_binding_ipv4=0.0.0.0 `
            --opt com.docker.network.driver.mtu=1500 `
            --label com.accessibility.network=true `
            --label com.accessibility.version=1.0.0 `
            --label description="Red compartida para el ecosistema accessibility" `
            accessibility-network
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Red accessibility-network creada exitosamente" $Green
            Write-ColorOutput "🔍 Subnet: 172.20.0.0/16" $Blue
            Write-ColorOutput "🚪 Gateway: 172.20.0.1" $Blue
            Show-NetworkDetails
        }
        else {
            Write-ColorOutput "❌ Error al crear la red accessibility-network" $Red
            exit 1
        }
    }
    
    "remove" {
        Write-ColorOutput "🗑️  Eliminando red accessibility-network..." $Yellow
        
        if (-not (Test-NetworkExists)) {
            Write-ColorOutput "⚠️  La red accessibility-network no existe" $Yellow
            exit 0
        }
        
        # Verificar si hay contenedores conectados
        $connectedContainers = docker network inspect accessibility-network --format "{{range .Containers}}{{.Name}}{{println}}{{end}}" 2>$null
        
        if ($connectedContainers -and $connectedContainers.Trim() -ne "") {
            if ($Force) {
                Write-ColorOutput "⚠️  Desconectando contenedores..." $Yellow
                $connectedContainers | ForEach-Object {
                    if ($_.Trim() -ne "") {
                        docker network disconnect accessibility-network $_.Trim() --force 2>$null
                    }
                }
            }
            else {
                Write-ColorOutput "❌ Hay contenedores conectados a la red:" $Red
                Write-Output $connectedContainers
                Write-ColorOutput "Usa -Force para desconectarlos y eliminar la red" $Yellow
                exit 1
            }
        }
        
        docker network rm accessibility-network
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Red accessibility-network eliminada" $Green
        }
        else {
            Write-ColorOutput "❌ Error al eliminar la red" $Red
            exit 1
        }
    }
    
    "inspect" {
        Write-ColorOutput "🔍 Inspeccionando red accessibility-network..." $Blue
        Show-NetworkDetails
    }
    
    "list" {
        Write-ColorOutput "📋 REDES DISPONIBLES:" $Blue
        docker network ls --format "table {{.Name}}\t{{.Driver}}\t{{.Scope}}\t{{.IPv4Address}}"
        
        Write-ColorOutput "`n🏷️  REDES DEL ECOSISTEMA ACCESSIBILITY:" $Yellow
        docker network ls --filter "label=com.accessibility.network=true" --format "table {{.Name}}\t{{.Driver}}\t{{.CreatedAt}}"
    }
    
    "test" {
        Write-ColorOutput "🧪 Probando conectividad de la red..." $Blue
        
        if (-not (Test-NetworkExists)) {
            Write-ColorOutput "❌ La red accessibility-network no existe" $Red
            exit 1
        }
        
        # Crear contenedor de prueba
        Write-ColorOutput "🔬 Creando contenedor de prueba..." $Blue
        
        $testResult = docker run --rm --network accessibility-network --name network-test alpine:latest ping -c 3 172.20.0.1 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Test de conectividad exitoso" $Green
            Write-ColorOutput "📊 Gateway 172.20.0.1 es accesible" $Blue
        }
        else {
            Write-ColorOutput "❌ Test de conectividad falló" $Red
            Write-Output $testResult
        }
        
        # Probar resolución DNS
        Write-ColorOutput "🔍 Probando resolución DNS..." $Blue
        $dnsTest = docker run --rm --network accessibility-network alpine:latest nslookup google.com 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ Resolución DNS funcional" $Green
        }
        else {
            Write-ColorOutput "❌ Problema con resolución DNS" $Red
        }
    }
}

Write-ColorOutput "`n📚 COMANDOS DISPONIBLES:" $Yellow
Write-ColorOutput "  create  - Crear la red accessibility-network"
Write-ColorOutput "  remove  - Eliminar la red (usa -Force para forzar)"
Write-ColorOutput "  inspect - Mostrar detalles de la red"
Write-ColorOutput "  list    - Listar todas las redes"
Write-ColorOutput "  test    - Probar conectividad de la red"
