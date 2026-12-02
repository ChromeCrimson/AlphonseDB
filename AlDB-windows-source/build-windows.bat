@echo off
REM Builds the AlDB installer. Needs Node.js (https://nodejs.org, the LTS version).
where node >nul 2>nul || (echo Install Node.js first: https://nodejs.org & pause & exit /b 1)
call npm install || (pause & exit /b 1)
call npm run dist || (pause & exit /b 1)
echo.
echo Done. Your installer is in the "dist" folder: AlDB Setup 1.0.0.exe (installs) and AlDB 1.0.0.exe (portable).
start "" dist
pause
