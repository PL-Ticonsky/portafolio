@echo off
setlocal
cd /d "%~dp0"
set "PYTHON_EXE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%PYTHON_EXE%" goto listo
for %%P in (py python python3) do (
    %%P -c "import sys; sys.exit(sys.version_info.major != 3)" >nul 2>&1 && (
        set "PYTHON_EXE=%%P"
        goto listo
    )
)
echo No se encontro Python 3. Instala Python 3 y vuelve a intentarlo.
pause
exit /b 1

:listo
echo Pulsa Ctrl+C para detener el portafolio.
"%PYTHON_EXE%" scripts\dev-server.py --open
if errorlevel 1 pause
