@echo off
setlocal
cd /d "%~dp0"
title Element Fusion Lab
echo Element Fusion Lab - 20 Card Edition
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 26 or newer, then reopen this file.
  pause
  exit /b 1
)
where pnpm.cmd >nul 2>nul
if errorlevel 1 (
  echo pnpm was not found. Open PowerShell and run: npm.cmd install -g pnpm
  echo Then reopen this file.
  pause
  exit /b 1
)
if not exist "node_modules" (
  echo Installing project packages for the first run...
  call pnpm.cmd install
  if errorlevel 1 (
    echo Package installation failed. Check the error above and your internet connection.
    pause
    exit /b 1
  )
)
echo Starting the game. Your browser should open automatically.
echo Keep this window open while you play. Press Ctrl+C to stop the game.
echo If a browser does not open, use the Local address printed below.
echo.
call pnpm.cmd dev --open
pause
