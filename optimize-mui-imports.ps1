# Script para optimizar imports de MUI
# Convierte imports agrupados a imports individuales para mejor tree-shaking

$files = Get-ChildItem -Path "src" -Include "*.tsx","*.ts" -Recurse

$totalFiles = 0
$modifiedFiles = 0

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw
    $originalContent = $content
    $modified = $false

    # Patrón para imports de @mui/material con múltiples componentes
    $pattern = 'import\s+\{([^}]+)\}\s+from\s+[''"]@mui/material[''"];?'

    if ($content -match $pattern) {
        Write-Host "Procesando: $($file.FullName)" -ForegroundColor Yellow

        $imports = $matches[1] -split ',' | ForEach-Object { $_.Trim() }
        $newImports = @()
        $styleImports = @()

        foreach ($import in $imports) {
            $import = $import.Trim()
            if ($import) {
                # Separar imports de styles (useTheme, alpha, etc.)
                if ($import -in @('useTheme', 'alpha', 'styled', 'css', 'keyframes')) {
                    $styleImports += $import
                } else {
                    $newImports += "import $import from '@mui/material/$import';"
                }
            }
        }

        # Agregar imports de styles si existen
        if ($styleImports.Count -gt 0) {
            $styleImportStr = ($styleImports | Sort-Object) -join ', '
            $newImports += "import { $styleImportStr } from '@mui/material/styles';"
        }

        # Reemplazar el import original
        $replacement = ($newImports | Sort-Object) -join "`n"
        $content = $content -replace $pattern, $replacement
        $modified = $true
    }

    # Patrón para imports de @mui/icons-material con múltiples iconos
    $iconPattern = 'import\s+\{([^}]+)\}\s+from\s+[''"]@mui/icons-material[''"];?'

    if ($content -match $iconPattern) {
        $icons = $matches[1] -split ',' | ForEach-Object { $_.Trim() }
        $newIconImports = @()

        foreach ($icon in $icons) {
            $icon = $icon.Trim()
            if ($icon) {
                # Manejar renombrados (Icon as NewName)
                if ($icon -match '(\w+)\s+as\s+(\w+)') {
                    $originalName = $matches[1]
                    $newName = $matches[2]
                    $newIconImports += "import $newName from '@mui/icons-material/$originalName';"
                } else {
                    $newIconImports += "import $icon from '@mui/icons-material/$icon';"
                }
            }
        }

        $iconReplacement = ($newIconImports | Sort-Object) -join "`n"
        $content = $content -replace $iconPattern, $iconReplacement
        $modified = $true
    }

    if ($modified) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $modifiedFiles++
        Write-Host "  ✓ Optimizado" -ForegroundColor Green
    }

    $totalFiles++
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Resumen:" -ForegroundColor Cyan
Write-Host "  Archivos procesados: $totalFiles" -ForegroundColor White
Write-Host "  Archivos modificados: $modifiedFiles" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "`nAhora ejecuta: npm run lint:fix" -ForegroundColor Yellow
