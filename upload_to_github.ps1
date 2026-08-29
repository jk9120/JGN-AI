# PowerShell GitHub Uploader for JGN AI
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "   Uploading JGN AI Assistant to GitHub (jk9120/JGN-AI)" -ForegroundColor Yellow
Write-Host "=======================================================" -ForegroundColor Cyan

Set-Location "d:\JGN AI"

Write-Host "`n[1/5] Initializing Git..." -ForegroundColor Green
git init

Write-Host "[2/5] Staging files..." -ForegroundColor Green
git add .

Write-Host "[3/5] Committing changes..." -ForegroundColor Green
git commit -m "Deploy JGN AI Assistant for Sahil Bhai with mobile optimization"

Write-Host "[4/5] Setting branch and remote..." -ForegroundColor Green
git branch -M main
git remote remove origin 2>$null
git remote add origin https://github.com/jk9120/JGN-AI.git

Write-Host "[5/5] Pushing to GitHub..." -ForegroundColor Green
git push -u origin main

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "   Upload Complete!" -ForegroundColor Green
Write-Host "   Live Website URL: https://jk9120.github.io/JGN-AI/" -ForegroundColor Yellow
Write-Host "=======================================================" -ForegroundColor Cyan
