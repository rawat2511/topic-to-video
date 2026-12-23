@echo off
cd /d "%~dp0"
title Topic to Video
if not exist .venv\Scripts\python.exe (echo Run SETUP.bat first. & pause & exit /b 1)
node server.mjs --open
pause
