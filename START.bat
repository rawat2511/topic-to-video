@echo off
cd /d "%~dp0"
title Topic to Video
if not exist .venv\Scripts\python.exe (echo Run SETUP.bat first. & pause & exit /b 1)
node -e "import('./tools/channel.mjs').then(m=>m.loadChannel('.'))" || (pause & exit /b 1)
start "Topic to Video" /min cmd /c "node server.mjs --open & pause"
