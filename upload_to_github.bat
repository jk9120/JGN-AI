@echo off
title GitHub Upload - JGN AI Assistant
cd /d "d:\JGN AI"

echo =======================================================
echo    Uploading JGN AI Assistant to GitHub (jk9120/JGN-AI)
echo =======================================================
echo.

echo [1/5] Initializing Git...
git init

echo [2/5] Staging all files...
git add .

echo [3/5] Committing changes...
git commit -m "Initial commit of JGN AI Assistant for Sahil Bhai with mobile optimization"

echo [4/5] Setting main branch & remote...
git branch -M main
git remote remove origin >nul 2>&1
git remote add origin https://github.com/jk9120/JGN-AI.git

echo [5/5] Pushing to GitHub...
git push -u origin main

echo.
echo =======================================================
echo    Upload Complete!
echo    Live Website Link (after enabling Pages):
echo    https://jk9120.github.io/JGN-AI/
echo =======================================================
pause
