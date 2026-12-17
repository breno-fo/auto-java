$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$SimplesSrc = Join-Path $Root "frontend-simples"
$SimplesImg = Join-Path $SimplesSrc "img"
$DropRoot = Join-Path $Root "netlify-drop"
$VitrineRoot = Join-Path $Root "frontend-vitrine"

Write-Host "[1/4] Garantindo imagens em frontend-simples/img..."
New-Item -ItemType Directory -Force -Path $SimplesImg | Out-Null
Copy-Item -Path (Join-Path $Root "prototipo-slides\img\*") -Destination $SimplesImg -Force
foreach ($img in @("cat-carro.jpg", "cat-moto.jpg", "cat-utilitario.jpg")) {
    $srcImg = Join-Path $VitrineRoot "public\images\$img"
    if (Test-Path $srcImg) {
        Copy-Item -Path $srcImg -Destination $SimplesImg -Force
    }
}

Write-Host "[2/4] Gerando netlify-drop/1-simples-java..."
$JavaDir = Join-Path $DropRoot "1-simples-java"
if (Test-Path $JavaDir) { Remove-Item -Recurse -Force $JavaDir }
Copy-Item -Recurse -Force $SimplesSrc $JavaDir

Write-Host "[3/4] Gerando netlify-drop/2-simples-php..."
$PhpDir = Join-Path $DropRoot "2-simples-php"
if (Test-Path $PhpDir) { Remove-Item -Recurse -Force $PhpDir }
Copy-Item -Recurse -Force $SimplesSrc $PhpDir

Get-ChildItem -Path $PhpDir -Filter "*.html" | ForEach-Object {
    $raw = Get-Content -Path $_.FullName -Raw -Encoding UTF8
    $updated = $raw.Replace("(Backend em Java)", "(Backend em PHP)").Replace(">Backend em Java<", ">Backend em PHP<")
    [System.IO.File]::WriteAllText($_.FullName, $updated, (New-Object System.Text.UTF8Encoding($false)))
}

$PhpConfig = @"
// Configuracao do backend desta versao do frontend simples.
// Pode ser sobrescrito temporariamente via ?api=https://sua-url na barra de endereco.
window.HORIZON_CONFIG = {
  backendTag: 'php',
  backendLabel: 'Backend em PHP',
  apiUrl: 'http://localhost:8086',
};
"@
[System.IO.File]::WriteAllText((Join-Path $PhpDir "js\config.js"), $PhpConfig, (New-Object System.Text.UTF8Encoding($false)))

Write-Host "[4/4] Compilando e copiando netlify-drop/3-vitrine-java..."
Push-Location $VitrineRoot
& npm.cmd run build
if ($LASTEXITCODE -ne 0) {
    Pop-Location
    throw "Falha no build de frontend-vitrine."
}
Pop-Location

$VitrineDrop = Join-Path $DropRoot "3-vitrine-java"
if (Test-Path $VitrineDrop) { Remove-Item -Recurse -Force $VitrineDrop }
Copy-Item -Recurse -Force (Join-Path $VitrineRoot "dist") $VitrineDrop

Write-Host "Pronto! Pastas geradas em: $DropRoot"
