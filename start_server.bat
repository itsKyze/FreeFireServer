@echo off
title FreeFireServer
echo ================================
echo   FreeFireServer - Starting...
echo ================================
echo.

cd /d "%~dp0"

echo [*] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    pause
    exit /b 1
)

echo [*] Stopping any running server on used ports...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr " :19134 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr " :19132 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr " :19133 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr " :8084 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr " :5000 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr " :25565 "') do taskkill /PID %%a /F >nul 2>&1
timeout /t 1 /nobreak >nul

echo [*] Checking game server dependencies...
if not exist node_modules (
    echo [*] Installing game server dependencies...
    npm install
)

echo [*] Checking auth server dependencies...
if not exist auth\node_modules (
    echo [*] Installing auth server dependencies...
    cd auth & npm install & cd ..
)

echo [*] Syncing .env to auth folder...
copy /y .env auth\.env >nul 2>&1

echo.
echo [*] Starting Connect Server (port 5000)...
start "ConnectServer" /min cmd /c "cd /d %~dp0auth && node connect-server/src/index.js"
timeout /t 1 /nobreak >nul

echo [*] Starting Login / Web Server (port 25565)...
start "LoginServer" /min cmd /c "cd /d %~dp0auth && node login-server/src/index.js"
timeout /t 1 /nobreak >nul

echo [*] Starting Match Server (port 10100)...
if exist match-server\match-server.exe (
    start "MatchServer" /min cmd /c "cd /d %~dp0match-server && .\match-server.exe -addr :10100"
    echo [OK] Match server started on port 10100
) else (
    echo [WARN] match-server.exe not found - run install_go_and_build.bat first
    echo [WARN] Game matches will not work without it
)
timeout /t 1 /nobreak >nul

echo [*] Starting Game Server...
echo.
echo ================================
echo   Ports:
echo     LIVE    : http://localhost:19134
echo     LOGIN   : http://localhost:19132
echo     MAIN    : http://localhost:19133
echo     TCP     : localhost:8084
echo     CONNECT : http://localhost:5000
echo     WEB/AUTH: http://localhost:25565
echo ================================
echo.
echo   Test live     : http://localhost:19134/live/ver.php
echo   Test guest    : http://localhost:5000/oauth/guest/register
echo   Test EUXISS   : http://localhost:25565/euxiss
echo   Test Download : http://localhost:25565/download
echo.
echo ================================
echo.

node src/server.js

pause
