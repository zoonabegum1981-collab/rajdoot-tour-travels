@echo off
cd /d "%~dp0"
start "Rajdoot Tour & Travels Server" /min cmd /c "python server.py serve"
timeout /t 2 /nobreak >nul
start "Rajdoot Tour & Travels" http://127.0.0.1:8000
