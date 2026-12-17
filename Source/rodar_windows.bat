@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

if not exist "backend\out" mkdir "backend\out"

set "JAVAC_BIN=javac"
set "JAVA_BIN=java"
if exist "jdk-27\bin\javac.exe" (
    set "JAVAC_BIN=jdk-27\bin\javac.exe"
    set "JAVA_BIN=jdk-27\bin\java.exe"
)

echo [1/2] Compilando backend Java do projeto Horizon...
if exist "%TEMP%\horizon_java_sources.txt" del /q "%TEMP%\horizon_java_sources.txt"
for /r "backend\src" %%f in (*.java) do (
    set "P=%%~ff"
    set "P=!P:\=/!"
    echo "!P!">> "%TEMP%\horizon_java_sources.txt"
)
"%JAVAC_BIN%" -encoding UTF-8 -d backend\out @"%TEMP%\horizon_java_sources.txt"
if errorlevel 1 (
    echo ERRO na compilacao! Verifique se o Java JDK 21+ esta instalado.
    pause
    exit /b 1
)

if "%AUTOJAVA_PORT%"=="" set "AUTOJAVA_PORT=8085"
if "%AUTOJAVA_DB_URL%"=="" set "AUTOJAVA_DB_URL=jdbc:mysql://localhost:3306/conserc_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Sao_Paulo"
if "%AUTOJAVA_DB_USER%"=="" set "AUTOJAVA_DB_USER=root"

echo [2/2] Subindo ApiServer em http://localhost:%AUTOJAVA_PORT% ...
"%JAVA_BIN%" -cp "backend\out;lib\mysql-connector-j-9.1.0.jar" autojava.ApiServer
pause
