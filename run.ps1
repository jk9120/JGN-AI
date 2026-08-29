# JGN AI Assistant PowerShell Launcher
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "    JGN AI Assistant - Starting for Sahil Bhai     " -ForegroundColor Yellow
Write-Host "===================================================" -ForegroundColor Cyan

Set-Location "d:\JGN AI"

if (-not (Test-Path "node_modules")) {
    Write-Host "`n[1/2] Pehli baar setup ho raha hai (npm install)..." -ForegroundColor Green
    npm install
}

Write-Host "`n[2/2] Server start ho raha hai..." -ForegroundColor Green
npm run dev
