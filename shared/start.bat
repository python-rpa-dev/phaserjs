@echo off
set GAME=%1
if "%GAME%"=="" (
    echo Usage: start ^<game^>
    echo Available games:
    for /d %%D in (games\*) do echo   %%~nD
    exit /b 1
)
set GAMEPATH=games\%GAME%
if not exist "%GAMEPATH%" (
    echo Error: game "%GAME%" not found
    exit /b 1
)
echo Starting "%GAME%" on http://localhost:8080
python -m http.server 8080 --directory "%GAMEPATH%"
pause
