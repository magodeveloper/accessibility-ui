#!/usr/bin/env pwsh

# ==============================================
# Script Master para Ecosistema Accessibility
# Gestión de red y orquestación de servicios
# ==============================================

param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("setup", "start", "stop", "restart", "status", "logs", "clean", "network")]
    [string]$Action,
    
    [ValidateSet("dev", "prod", "all")]
    [string]$Environment = "dev",
    
    [ValidateSet("ui", "gateway", "middleware", "analysis", "reports", "users", "redis", "all")]
    [string]$Service = "all",
    
    [switch]$Detached,
    [switch]$Force,
    [switch]$Build
)

# Colores para output
$Green = "`e[32m"
$Yellow = "`e[33m"
$Red = "`e[31m"
$Blue = "`e[34m"
$Cyan = "`e[36m"
$Reset = "`e[0m"

function Write-ColorOutput {
    param($Message, $Color = $Reset)
    Write-Host "$Color$Message$Reset"
}

# Rutas de los proyectos
$ProjectPaths = @{
    "ui"         = "C:\Git\accessibility-ui"
    "gateway"    = "C:\Git\accessibility-gw"
    "middleware" = "C:\Git\accessibility-mw"
    "analysis"   = "C:\Git\accessibility-ms-analysis"
    "reports"    = "C:\Git\accessibility-ms-reports"
    "users"      = "C:\Git\accessibility-ms-users"
}

function Test-NetworkExists {
    $networks = docker network ls --format "{{.Name}}" 2>$null
    return $networks -contains "accessibility-network"
}

function Invoke-NetworkSetup {
    Write-ColorOutput "🌐 Configurando red accessibility-network..." $Blue
    
    if (-not (Test-NetworkExists)) {
        Write-ColorOutput "📦 Creando red accessibility-network..." $Yellow
        & "C:\Git\accessibility-ui\manage-network.ps1" create
        
        if ($LASTEXITCODE -ne 0) {
            Write-ColorOutput "❌ Error al crear la red" $Red
            exit 1
        }
    }
    else {
        Write-ColorOutput "✅ Red accessibility-network ya existe" $Green
    }
}

function Invoke-ServiceAction {
    param($ServiceName, $ProjectPath, $ActionType)
    
    if (-not (Test-Path $ProjectPath)) {
        Write-ColorOutput "⚠️  Proyecto $ServiceName no encontrado en: $ProjectPath" $Yellow
        return
    }
    
    Write-ColorOutput "🔄 $ActionType $ServiceName en modo $Environment..." $Cyan
    
    Push-Location $ProjectPath
    
    try {
        switch ($ActionType) {
            "start" {
                $composeFile = if ($Environment -eq "dev") { "docker-compose.dev.yml" } else { "docker-compose.yml" }
                
                if (Test-Path $composeFile) {
                    $args = @("up")
                    if ($Detached) { $args += "-d" }
                    if ($Build) { $args += "--build" }
                    $args += "-f", $composeFile
                    
                    & docker-compose @args
                }
                else {
                    Write-ColorOutput "⚠️  Archivo $composeFile no encontrado para $ServiceName" $Yellow
                }
            }
            
            "stop" {
                docker-compose down 2>$null
                if (Test-Path "docker-compose.dev.yml") {
                    docker-compose -f docker-compose.dev.yml down 2>$null
                }
            }
            
            "status" {
                $containers = docker ps --filter "name=$ServiceName" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
                if ($containers) {
                    Write-Output $containers
                }
                else {
                    Write-ColorOutput "❌ Sin contenedores activos para $ServiceName" $Red
                }
            }
            
            "logs" {
                docker-compose logs -f --tail=50
            }
        }
    }
    finally {
        Pop-Location
    }
}

function Show-SystemStatus {
    Write-ColorOutput "📊 ESTADO DEL ECOSISTEMA ACCESSIBILITY" $Blue
    Write-ColorOutput "=" * 50 $Blue
    
    # Estado de la red
    Write-ColorOutput "`n🌐 RED:" $Yellow
    if (Test-NetworkExists) {
        Write-ColorOutput "✅ accessibility-network: Activa" $Green
        $connectedContainers = docker network inspect accessibility-network --format "{{range .Containers}}{{.Name}}{{println}}{{end}}" 2>$null
        if ($connectedContainers -and $connectedContainers.Trim() -ne "") {
            Write-ColorOutput "🔗 Contenedores conectados:" $Cyan
            $connectedContainers | ForEach-Object { 
                if ($_.Trim() -ne "") { 
                    Write-ColorOutput "   - $($_.Trim())" $Green 
                }
            }
        }
    }
    else {
        Write-ColorOutput "❌ accessibility-network: No existe" $Red
    }
    
    # Estado de servicios
    Write-ColorOutput "`n🚀 SERVICIOS:" $Yellow
    
    $allContainers = docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" --filter "name=accessibility"
    if ($allContainers) {
        Write-Output $allContainers
    }
    else {
        Write-ColorOutput "❌ No hay servicios de accessibility ejecutándose" $Red
    }
    
    # URLs de acceso
    Write-ColorOutput "`n🌐 URLS DE ACCESO:" $Yellow
    $runningContainers = docker ps --format "{{.Names}}" --filter "name=accessibility"
    
    if ($runningContainers -contains "accessibility-ui-dev") {
        Write-ColorOutput "📱 Frontend (Dev): http://localhost:3000" $Green
    }
    if ($runningContainers -contains "accessibility-ui") {
        Write-ColorOutput "📱 Frontend (Prod): http://localhost:3000" $Green
    }
    if ($runningContainers -contains "accessibility-gateway") {
        Write-ColorOutput "🚪 Gateway: http://localhost:8100" $Green
    }
    if ($runningContainers -contains "accessibility-mw" -or $runningContainers -contains "accessibility-mw-dev") {
        Write-ColorOutput "⚙️  Middleware: http://localhost:3001" $Green
    }
}

# Acción principal
switch ($Action) {
    "setup" {
        Write-ColorOutput "🚀 Configurando ecosistema accessibility..." $Blue
        
        # Configurar red
        Invoke-NetworkSetup
        
        # Verificar proyectos
        Write-ColorOutput "`n📁 Verificando proyectos..." $Yellow
        foreach ($project in $ProjectPaths.GetEnumerator()) {
            if (Test-Path $project.Value) {
                Write-ColorOutput "✅ $($project.Key): $($project.Value)" $Green
            }
            else {
                Write-ColorOutput "❌ $($project.Key): $($project.Value) - No encontrado" $Red
            }
        }
        
        Write-ColorOutput "`n✅ Setup completado. Usa 'start' para iniciar servicios." $Green
    }
    
    "start" {
        Write-ColorOutput "🚀 Iniciando servicios en modo $Environment..." $Blue
        
        # Verificar red
        if (-not (Test-NetworkExists)) {
            Write-ColorOutput "⚠️  Red no existe. Ejecutando setup..." $Yellow
            Invoke-NetworkSetup
        }
        
        if ($Service -eq "all") {
            # Orden de inicio: Redis -> Gateway -> Microservicios -> Middleware -> UI
            $startOrder = @("gateway", "analysis", "reports", "users", "middleware", "ui")
            
            foreach ($svc in $startOrder) {
                if ($ProjectPaths.ContainsKey($svc)) {
                    Invoke-ServiceAction $svc $ProjectPaths[$svc] "start"
                    Start-Sleep -Seconds 2  # Pequeña pausa entre servicios
                }
            }
        }
        else {
            if ($ProjectPaths.ContainsKey($Service)) {
                Invoke-ServiceAction $Service $ProjectPaths[$Service] "start"
            }
            else {
                Write-ColorOutput "❌ Servicio desconocido: $Service" $Red
            }
        }
    }
    
    "stop" {
        Write-ColorOutput "🛑 Deteniendo servicios..." $Yellow
        
        if ($Service -eq "all") {
            foreach ($project in $ProjectPaths.GetEnumerator()) {
                Invoke-ServiceAction $project.Key $project.Value "stop"
            }
        }
        else {
            if ($ProjectPaths.ContainsKey($Service)) {
                Invoke-ServiceAction $Service $ProjectPaths[$Service] "stop"
            }
        }
    }
    
    "restart" {
        Write-ColorOutput "🔄 Reiniciando servicios..." $Blue
        & $MyInvocation.MyCommand.Path stop -Service $Service
        Start-Sleep -Seconds 3
        & $MyInvocation.MyCommand.Path start -Environment $Environment -Service $Service -Detached:$Detached -Build:$Build
    }
    
    "status" {
        Show-SystemStatus
    }
    
    "logs" {
        if ($Service -eq "all") {
            Write-ColorOutput "📋 Mostrando logs de todos los servicios..." $Blue
            docker logs --tail=100 -f $(docker ps --format "{{.Names}}" --filter "name=accessibility")
        }
        else {
            if ($ProjectPaths.ContainsKey($Service)) {
                Invoke-ServiceAction $Service $ProjectPaths[$Service] "logs"
            }
        }
    }
    
    "clean" {
        Write-ColorOutput "🧹 Limpiando sistema..." $Red
        
        if ($Force) {
            # Detener todos los servicios
            & $MyInvocation.MyCommand.Path stop -Service all
            
            # Limpiar contenedores
            docker ps -a --filter "name=accessibility" --format "{{.Names}}" | ForEach-Object {
                docker rm $_ --force 2>$null
            }
            
            # Limpiar imágenes
            docker images --filter "reference=accessibility*" --format "{{.Repository}}:{{.Tag}}" | ForEach-Object {
                docker rmi $_ --force 2>$null
            }
            
            # Limpiar volúmenes
            docker volume ls --filter "name=accessibility" --format "{{.Name}}" | ForEach-Object {
                docker volume rm $_ --force 2>$null
            }
            
            Write-ColorOutput "✅ Limpieza completa realizada" $Green
        }
        else {
            Write-ColorOutput "⚠️  Usa -Force para confirmar la limpieza completa" $Yellow
        }
    }
    
    "network" {
        & "C:\Git\accessibility-ui\manage-network.ps1" inspect
    }
}

Write-ColorOutput "`n📚 USO:" $Yellow
Write-ColorOutput "  .\accessibility-master.ps1 setup" $Cyan
Write-ColorOutput "  .\accessibility-master.ps1 start -Environment dev -Service all -Detached" $Cyan
Write-ColorOutput "  .\accessibility-master.ps1 status" $Cyan
Write-ColorOutput "  .\accessibility-master.ps1 logs -Service ui" $Cyan
Write-ColorOutput "  .\accessibility-master.ps1 stop -Service all" $Cyan
