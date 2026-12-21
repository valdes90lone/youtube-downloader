# VIDEO DOWNLOADER

Application React + TypeScript avec un backend Flask/yt-dlp.

## Frontend

```bash
npm install
cp .env.example .env
npm run dev
```

Configurer `VITE_API_BASE_URL=http://127.0.0.1:5000` dans le fichier `.env` du frontend si nécessaire.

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

## API

- `GET /api/health` : santé du backend.
- `GET /api/system/status` : présence des dépendances.
- `POST /api/analyze` avec `{"url":"https://www.youtube.com/watch?v=..."}` : métadonnées et formats réels.
- `POST /api/download` avec `{"url":"...","formatId":"...","fileName":"mon-fichier.mp4"}` : crée un job et retourne un identifiant (202).
- `GET /api/download/{id}/events` : progression SSE.
- `GET /api/download/{id}/file` : récupère le fichier final.

## Fonctionnement et limites

Le backend télécharge dans `backend/downloads`, puis le navigateur récupère le fichier final. Le navigateur peut proposer son propre dialogue d'enregistrement selon ses paramètres. Pour des raisons de sécurité du navigateur, une page web ne peut pas transmettre au serveur le chemin local choisi dans le sélecteur de dossier ; le nom du dossier sélectionné côté interface n'est donc pas utilisé comme chemin serveur. Cette étape devra être remplacée par un mécanisme local dédié si l'on veut écrire directement dans le dossier choisi.

Les jobs sont conservés en mémoire du processus et les fichiers restent dans le dossier downloads. Un redémarrage efface l'état des jobs, pas nécessairement les fichiers. Pour plusieurs workers ou plusieurs utilisateurs, il faudra un stockage partagé, une file de tâches, une authentification, des quotas et un nettoyage automatique.

Utiliser uniquement des contenus que vous êtes autorisé à télécharger et respecter les conditions des plateformes et les droits des titulaires.
