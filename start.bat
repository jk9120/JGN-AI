@echo off
title JGN AI Assistant Server
cd /d "d:\JGN AI"
echo ===================================================
echo     JGN AI Assistant - Starting Server for Sahil Bhai
echo ===================================================
echo.

if not exist "node_modules\" (
    echo [1/2] Pehli baar dependencies install ho rahi hain, kripya wait karein...
    call npm install
    echo.
)

echo [2/2] Vite Dev Server start ho raha hai (PC + Mobile)...
echo.
call npm run dev
pause
