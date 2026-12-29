@echo off
setlocal
cd /d "%~dp0"
title Offline Toolbox — Local Survival Knowledge System

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js 22.5+ is required to run Offline Toolbox.
  echo Please install Node.js or place portable node.exe in bin\node\
  pause
  exit /b 1
)

echo.
echo ============================================================
echo   OFFLINE TOOLBOX  ^|  100%% Local Survival Knowledge System
echo ============================================================
echo   Starting local server on http://127.0.0.1:4173 ...
echo   Press Ctrl+C to shut down cleanly.
echo ============================================================
echo.

set "OFFLINE_TOOLBOX_OPEN=1"
node server/index.mjs
pause
