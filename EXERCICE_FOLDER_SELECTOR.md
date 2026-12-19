# Challenge 04 — FolderSelector

## Mission
Intégrer une étape de destination au workflow de youtube-downloader. Le code est volontairement imparfait : diagnostique, corrige, puis vérifie le comportement.

## Règles
- Travaille uniquement sur cette branche.
- Commence par lancer le build et lire les erreurs.
- Tu peux refactoriser si tu peux expliquer pourquoi.
- Les dossiers sont des données fictives : aucune écriture réelle sur le disque n'est effectuée.
- Le navigateur ne peut pas parcourir librement le système de fichiers. Cette étape simule donc des destinations.

## Ce qu'on attend de toi
1. Corriger toutes les erreurs TypeScript et de compilation.
2. Corriger la sélection : la carte active doit correspondre à l'identifiant du dossier.
3. Faire fonctionner le récapitulatif sans crash, y compris sans format sélectionné.
4. Valider le nom du fichier (vide, espaces, caractères interdits) et transmettre le nom validé au parent.
5. Corriger les incohérences de props entre Downloader, FolderSelector et ses sous-composants.
6. Empêcher le passage à l'étape suivante si format, dossier ou nom sont invalides.
7. Ajouter les états visuels utiles : sélection active, erreur, liste vide, bouton désactivé si nécessaire.
8. Vérifier l'affichage mobile et desktop.

## Fonctionnalités attendues
- Afficher le format sélectionné (type, qualité ou bitrate, extension, taille).
- Afficher trois dossiers simulés avec leur chemin et espace disponible.
- Sélectionner un seul dossier à la fois.
- Afficher le dossier sélectionné dans le récapitulatif.
- Modifier le nom du fichier.
- Construire un aperçu du nom final avec la bonne extension.
- Continuer uniquement si toutes les informations sont valides.

## Pistes techniques
- Compare les identifiants, pas les libellés.
- Réduis l'union discriminée avec la propriété `kind`.
- Vérifie les valeurs null avant de lire leurs propriétés.
- Le parent doit être la source de vérité pour les données partagées.
- Vérifie les espaces et les valeurs booléennes dans les classes conditionnelles.
- Distingue un identifiant technique d'un nom destiné à l'affichage.

## Critères de réussite
- `npm run build` passe.
- Aucun crash lorsque le format ou le dossier n'est pas encore sélectionné.
- On ne peut pas continuer sans sélection valide.
- Le récapitulatif correspond toujours aux choix visibles.
- Les boutons secondaires ne déclenchent pas de soumission involontaire.
- Le rendu reste lisible à 320 px et sur grand écran.

## Fichiers concernés
- `src/pages/Downloader.tsx`
- `src/types/folder.ts`
- `src/data/folderMock.ts`
- `src/components/FolderSelector.tsx`
- `src/components/FolderCard.tsx`
- `src/components/FolderSummary.tsx`

## Note
Les chemins et l'espace disque sont fictifs. Le challenge porte sur React, TypeScript, l'architecture et l'interface, pas sur l'accès réel au système de fichiers.
<<<<<<< HEAD
=======

>>>>>>> fix/responsive-layout-and-header
