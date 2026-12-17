@echo off
cd /d "%~dp0"
echo Iniciando Backend Java (porta 8085) e Backend PHP (porta 8086)...
start "Horizon - Backend Java (8085)" cmd /k rodar_windows.bat
start "Horizon - Backend PHP (8086)" cmd /k rodar_php_windows.bat
