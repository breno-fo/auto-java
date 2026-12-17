@echo off
setlocal
cd /d "%~dp0backend-php"

set "PHP_BIN=php"
where php >nul 2>&1
if errorlevel 1 (
    if exist "C:\Program Files\XAMPP\php\php.exe" (
        set "PHP_BIN=C:\Program Files\XAMPP\php\php.exe"
    ) else if exist "C:\xampp\php\php.exe" (
        set "PHP_BIN=C:\xampp\php\php.exe"
    ) else (
        echo ERRO: php.exe nao encontrado no PATH nem no XAMPP.
        pause
        exit /b 1
    )
)

if "%AUTOJAVA_PHP_PORT%"=="" set "AUTOJAVA_PHP_PORT=8086"
if "%AUTOJAVA_ALLOWED_ORIGIN%"=="" set "AUTOJAVA_ALLOWED_ORIGIN=*"

echo Subindo API PHP em http://localhost:%AUTOJAVA_PHP_PORT% ...
"%PHP_BIN%" -S localhost:%AUTOJAVA_PHP_PORT% -t public public/index.php
pause
