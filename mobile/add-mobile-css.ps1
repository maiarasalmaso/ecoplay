# Script PowerShell para adicionar CSS mobile em todas as páginas HTML
# Adiciona a linha de CSS mobile após o último link CSS existente

$htmlFiles = @(
    "energia-renovavel.html",
    "ecosons.html", 
    "eco-city.html",
    "eco-garden.html",
    "eco-match.html",
    "eco-math.html",
    "ecoquiz.html",
    "memory-game.html",
    "space-adventure.html"
)

$mobileCssLine = '    <link rel="stylesheet" href="mobile/mobile-responsive.css">'

foreach ($file in $htmlFiles) {
    $filePath = "..\$file"
    
    if (Test-Path $filePath) {
        Write-Host "Processando $file..."
        
        $content = Get-Content $filePath -Raw
        
        # Verifica se já tem o CSS mobile
        if ($content -notmatch "mobile/mobile-responsive.css") {
            # Encontra a última linha de CSS e adiciona o mobile CSS após ela
            $content = $content -replace '(.*<link rel="stylesheet"[^>]*>)', "`$1`n$mobileCssLine"
            
            # Salva o arquivo
            Set-Content -Path $filePath -Value $content -NoNewline
            Write-Host "✓ CSS mobile adicionado em $file"
        } else {
            Write-Host "⚠ CSS mobile já existe em $file"
        }
    } else {
        Write-Host "✗ Arquivo $file não encontrado"
    }
}

Write-Host "`nConcluído! CSS mobile adicionado em todas as páginas."