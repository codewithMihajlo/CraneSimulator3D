@echo off
cd /d "%~dp0"
echo CRANE SIMULATOR MS V2.0
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nije pronadjen. Instaliraj Node.js LTS, pa pokreni ponovo.
  pause
  exit /b 1
)
if not exist "node_modules\vite" (
  echo Instalacija biblioteka...
  call npm install
  if errorlevel 1 (
    echo Instalacija nije uspela. Proveri internet i Node.js.
    pause
    exit /b 1
  )
)
echo Otvori http://127.0.0.1:5173/ u pregledacu.
call npm run dev
pause
