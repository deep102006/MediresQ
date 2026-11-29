@echo off
setlocal
title MediResQ - Web App

echo.
echo ==========================================
echo          MediResQ - Web Application
echo ==========================================
echo.

cd /d "%~dp0"

if not exist "web-app\package.json" (
    echo ERROR: Could not find web-app\package.json.
    echo Make sure this file is in the main MediResQ repository folder.
    echo.
    pause
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js is not installed or is not on PATH.
    echo Install the Node.js LTS version from https://nodejs.org/
    echo Then close and reopen this launcher.
    echo.
    pause
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo ERROR: npm was not found. Reinstall Node.js LTS and try again.
    echo.
    pause
    exit /b 1
)

cd /d "%~dp0web-app"

if not exist "node_modules" (
    echo First-time setup: installing web-app dependencies...
    echo This may take a few minutes.
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo ERROR: Dependency installation failed.
        echo Check your internet connection and try again.
        echo.
        pause
        exit /b 1
    )
)

echo.
echo Starting MediResQ web application...
echo Keep this window open while using the app.
echo.
call npm run dev

echo.
echo The development server has stopped.
pause
