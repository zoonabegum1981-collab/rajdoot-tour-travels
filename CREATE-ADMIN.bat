@echo off
cd /d "%~dp0"
python server.py create-admin --username admin
pause
