@echo off
set GAME=%1
set PORT=%2
if "%PORT%"=="" set PORT=8080
if "%GAME%"=="" (
    echo Usage: start ^<game^> [port]
    echo Available games:
    for /d %%D in (games\*) do echo   %%~nD
    echo.
    echo Example:
    echo   start tictactoe
    echo   start tictactoe 8081
    exit /b 1
)
set GAMEPATH=games\%GAME%
if not exist "%GAMEPATH%" (
    echo Error: game "%GAME%" not found
    echo Available games:
    for /d %%D in (games\*) do echo   %%~nD
    exit /b 1
)
echo Starting "%GAME%" on http://localhost:%PORT%
echo Press Ctrl+C to stop the server
pushd "%~dp0\.."
python -m http.server %PORT% --bind 127.0.0.1 --directory "%CD%\%GAMEPATH%"
popd
