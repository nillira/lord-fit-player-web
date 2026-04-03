@echo off
title Lord Fit Player - KN TECH
mode con: cols=65 lines=12
color 0A

:: Configurações de Caminho
set "PROJECT_PATH=C:\Users\"Nome de usuario"\lord-fit-player"
set "BRAVE_EXE=%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe"

:: Se o Brave não estiver na pasta de Programas, tenta na pasta x86 ou LocalData
if not exist "%BRAVE_EXE%" set "BRAVE_EXE=%ProgramFiles(x86)%\BraveSoftware\Brave-Browser\Application\brave.exe"
if not exist "%BRAVE_EXE%" set "BRAVE_EXE=%LocalAppData%\BraveSoftware\Brave-Browser\Application\brave.exe"

echo ==========================================
echo       INICIANDO SISTEMA LORD FIT
echo ==========================================
echo.

:: 1. Entra na pasta do projeto
cd /d "%PROJECT_PATH%"

:: 2. Inicia o servidor em segundo plano (sem travar o terminal)
echo [1/2] Ligando Servidor...
start /b node server.js

:: 3. Pequena pausa para o servidor "acordar"
timeout /t 3 >nul

:: 4. Abre o Brave na página do Player
echo [2/2] Abrindo Brave...
if exist "%BRAVE_EXE%" (
    start "" "%BRAVE_EXE%" "http://localhost:3000"
) else (
    echo [!] Brave nao encontrado, usando navegador padrao...
    start http://localhost:3000
)

echo.
echo SISTEMA ONLINE!
echo Mantenha esta janela aberta para ouvir musica.
echo.
pause
