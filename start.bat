@echo off
echo ===================================================
echo   Avvio Completo OraPerOra (Back-end + Front-end)
echo ===================================================

echo Avvio Back-end Spring Boot (porta 8080)...
start "OraPerOra - Backend Spring Boot" cmd /k "cd /d %~dp0backend && run.bat"

timeout /t 3 /nobreak >nul

echo Avvio Front-end Vite React (porta 5173)...
start "OraPerOra - Frontend React" cmd /k "cd /d %~dp0frontend && run.bat"

echo.
echo ===================================================
echo   Applicazione in avvio!
echo   Front-end: http://localhost:5173
echo   Back-end:  http://localhost:8080
echo ===================================================
