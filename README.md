# VIDEO DOWNLOADER

Application organisée en deux projets indépendants :

```text
youtube-downloader/
├── backend/   # API Flask + yt-dlp
├── frontend/  # React + TypeScript + Vite
└── README.md
```

## Frontend

Prérequis : Node.js et npm.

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

Prérequis : Python 3.11+ et FFmpeg installé et accessible dans PATH.

Windows (PowerShell) :

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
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
- `POST /api/analyze` : analyse d'une URL YouTube.
- `POST /api/download` : démarrage d'un téléchargement.
- `GET /api/download/{id}/events` : progression SSE.
- `GET /api/download/{id}/file` : récupération du fichier final.

## Fonctionnement et limites

Le backend télécharge dans `backend/downloads`, puis le navigateur récupère le fichier final. Une page web ne peut pas transmettre au serveur le chemin local choisi dans le sélecteur de dossier du navigateur. La sélection de dossier actuelle ne constitue donc pas un chemin serveur.

Les tâches sont conservées en mémoire du processus. Un redémarrage efface leur état. Avant un déploiement public, prévoir notamment stockage partagé, file de tâches, authentification, quotas, annulation et nettoyage automatique.

Utiliser uniquement des contenus que vous êtes autorisé à télécharger et respecter les conditions des plateformes et les droits des titulaires.
