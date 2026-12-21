@echo off
setlocal
title VIDEO DOWNLOADER - Demarrage

set "ROOT=%~dp0"

echo.
echo ==========================================
echo        VIDEO DOWNLOADER
echo ==========================================
echo.

if not exist "%ROOT%backend\app.py" (
    echo [ERREUR] Dossier backend introuvable.
    pause
    exit /b 1
)

if not exist "%ROOT%frontend\package.json" (
    echo [ERREUR] Dossier frontend introuvable.
    pause
    exit /b 1
)

echo [1/2] Preparation du backend...
pushd "%ROOT%backend"

if not exist ".venv\Scripts\python.exe" (
    where py >nul 2>nul
    if not errorlevel 1 (
        py -3 -m venv .venv
    ) else (
        python -m venv .venv
    )
    if errorlevel 1 (
        echo [ERREUR] Impossible de creer l'environnement Python.
        popd
        pause
        exit /b 1
    )
)

if not exist ".env" (
    copy ".env.example" ".env" >nul
    echo Fichier backend\.env cree. Configure tes cookies YouTube si necessaire.
)

".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 (
    echo [ERREUR] Installation des dependances backend impossible.
    popd
    pause
    exit /b 1
)

start "VIDEO DOWNLOADER - Backend Flask" cmd /k "cd /d ""%ROOT%backend"" && .venv\Scripts\python.exe app.py"
popd

echo.
echo [2/2] Preparation du frontend...
pushd "%ROOT%frontend"

if not exist ".env" (
    copy ".env.example" ".env" >nul
)

if not exist "node_modules" (
    npm install
    if errorlevel 1 (
        echo [ERREUR] Installation des dependances frontend impossible.
        popd
        pause
        exit /b 1
    )
)

start "VIDEO DOWNLOADER - Frontend Vite" cmd /k "cd /d ""%ROOT%frontend"" && npm run dev -- --host 127.0.0.1"
popd

echo.
echo ==========================================
echo Application en cours de demarrage.
echo Frontend : http://127.0.0.1:5173
echo Backend  : http://127.0.0.1:5000
echo.
echo Deux fenetres de terminal ont ete ouvertes.
echo Tu peux fermer cette fenetre.
echo ==========================================
timeout /t 3 >nul
exit /b 0
