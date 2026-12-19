# YouTube Downloader

Interface web de démonstration pour préparer un téléchargement vidéo ou audio à travers un parcours guidé.

> Le projet est actuellement en phase frontend. Les données vidéo, les formats et les destinations sont simulés : aucun téléchargement réel ni écriture dans le système de fichiers n'est effectué.

## Fonctionnalités actuelles

- Saisie et validation basique d'une URL YouTube.
- Présentation des informations d'une vidéo de démonstration.
- Sélection d'un format vidéo ou audio.
- Sélection d'un dossier de destination simulé.
- Personnalisation et validation du nom de fichier.
- Récapitulatif des choix avant l'étape suivante.
- Interface responsive avec navigation latérale.

## Technologies

- React
- TypeScript
- Vite
- Tailwind CSS v4
- daisyUI
- Font Awesome

## Installation

Prérequis : Node.js et npm.

```bash
npm install
```

## Lancer le projet en développement

```bash
npm run dev
```

Vite affiche ensuite l'adresse locale à ouvrir dans le navigateur.

## Vérifier la compilation

```bash
npm run build
```

## Structure principale

```text
src/
├── components/   # Composants d'interface réutilisables
├── data/         # Données de démonstration
├── pages/        # Écrans et orchestration du parcours
├── types/        # Types TypeScript partagés
├── assets/       # Ressources locales
├── App.tsx       # Layout global
└── index.css     # Thème et styles globaux
```

## Limites actuelles et évolutions

Le navigateur ne peut pas parcourir librement les dossiers de l'ordinateur. Une future intégration devra utiliser une API de sélection de fichiers compatible ou une application locale. Le moteur de téléchargement et son backend restent à intégrer.

Les prochaines évolutions envisagées sont la persistance des préférences, l'historique des téléchargements, puis l'intégration d'un backend capable de traiter les demandes autorisées.
