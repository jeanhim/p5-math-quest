@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "PY_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
if exist "%PY_EXE%" (
    "%PY_EXE%" qa_check.py
) else (
    python qa_check.py
)

exit /b %ERRORLEVEL%
