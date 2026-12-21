# VIDEO DOWNLOADER

Application organisée en deux projets indépendants :

```text
youtube-downloader/
├── backend/   # API Flask + yt-dlp
├── frontend/  # React + TypeScript + Vite
├── start.bat  # démarrage local sous Windows
└── README.md
```

## Démarrage rapide sous Windows

Double-clique sur `start.bat` à la racine du projet. Le script ouvre deux fenêtres de terminal : une pour Flask et une pour Vite. Au premier démarrage, il crée l'environnement Python, installe les dépendances manquantes et crée les fichiers `.env` à partir des exemples s'ils n'existent pas encore.

Après le premier démarrage, configure si nécessaire `backend/.env` et place ton export de cookies dans `backend/cookies.txt`. Le script ne remplace jamais un fichier `.env` déjà existant.

Frontend : `http://127.0.0.1:5173`
Backend : `http://127.0.0.1:5000`

## Frontend

Prérequis : Node.js et npm.

Installation manuelle :

```bash
cd frontend
npm install
```

Créer `frontend/.env` à partir de `frontend/.env.example`, puis lancer :

```bash
npm run dev
```

La variable `VITE_API_BASE_URL` doit pointer vers l'API, par défaut `http://127.0.0.1:5000`.

## Backend

Prérequis : Python 3.11+, Node.js (runtime JavaScript yt-dlp) et FFmpeg installé et accessible dans PATH.

Windows (PowerShell) :

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python app.py
```

Linux/macOS :

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```

API locale : `http://127.0.0.1:5000`.

## Endpoints

- `GET /api/health` : santé du backend.
- `GET /api/system/status` : présence des dépendances.
- `POST /api/analyze` : analyse d’une vidéo YouTube.
- `POST /api/playlist/analyze` : analyse une playlist et retourne ses vidéos.
- `POST /api/playlist/download` : télécharge toute la playlist selon la qualité choisie et prépare une archive ZIP.
- `POST /api/download` : démarrage d’un téléchargement individuel.
- `GET /api/download/{id}/events` : progression SSE.
- `GET /api/download/{id}/file` : récupération du fichier final.

## Fonctionnement et limites

Le backend télécharge dans `backend/downloads`, puis le navigateur récupère le fichier final. Une page web ne peut pas transmettre au serveur le chemin local choisi dans le sélecteur de dossier du navigateur. La sélection de dossier actuelle ne constitue donc pas un chemin serveur.

### Authentification YouTube sous Windows

L’extraction automatique des cookies Chrome peut échouer avec DPAPI. La méthode recommandée est d’exporter les cookies YouTube au format Netscape dans `backend/cookies.txt`, puis de définir `YTDLP_COOKIES_FILE=cookies.txt` dans `backend/.env`. Le fichier `cookies.txt` est ignoré par Git : ne le publie jamais et ne le partage pas. L’option `YTDLP_COOKIES_FROM_BROWSER` reste facultative et désactivée par défaut.

Node.js et FFmpeg sont détectés automatiquement via PATH. Si nécessaire, configure `NODE_LOCATION` et `FFMPEG_LOCATION` dans `backend/.env`. Les téléchargements sont isolés par identifiant de tâche pour éviter les collisions de fichiers. La limite de tâches simultanées est configurable avec `MAX_CONCURRENT_DOWNLOADS`; les autres attendent leur tour.

Les tâches sont conservées en mémoire du processus. Un redémarrage efface leur état. Avant un déploiement public, prévoir notamment stockage partagé, file de tâches, authentification, quotas, annulation et nettoyage automatique.

Utiliser uniquement des contenus que vous êtes autorisé à télécharger et respecter les conditions des plateformes et les droits des titulaires.
