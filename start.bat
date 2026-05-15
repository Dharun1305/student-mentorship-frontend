@echo off
echo ========================================
echo  Student Mentorship System Launcher
echo ========================================
echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && npm run dev"

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %~dp0 && npm start"

echo.
echo ========================================
echo Both servers are starting!
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo You can close this window now.
echo The servers are running in separate windows.
timeout /t 5
