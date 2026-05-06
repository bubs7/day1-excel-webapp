@echo off
chcp 65001 > nul
title Excel Dashboard

echo.
echo  Excel Dashboard Starting...
echo.

if not exist "node_modules" (
    echo  Installing dependencies, please wait...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo  Failed to install packages. Please make sure Node.js is installed.
        pause
        exit /b 1
    )
    echo.
)

echo  Starting development server...
echo  Browser will open automatically at http://localhost:5173
echo.
call npm run dev
