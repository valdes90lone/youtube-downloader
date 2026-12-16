import {type WorkflowStep } from "../types/download";
import { faDownload, faFolder, faLink, faSliders, faClockRotateLeft, faGear, type IconDefinition } from "@fortawesome/free-solid-svg-icons";

export const WORKFLOW_STEPS: WorkflowStep[] = [ 
  { id: "url", number: 1, label: "URL", description: "Lien de la vidéo", icon : faLink }, 
  { id: "formats", number: 2, label: "Formats", description: "Choix du format", icon : faSliders }, 
  { id: "folder", number: 3, label: "Dossier", description: "Destination", icon : faFolder }, 
  { id: "download", number: 4, label: "Téléchargement", description: "Progression", icon : faDownload }, 
];

export const NAV_ITEMS = [
  {
    id: "downloader",
    label: "Téléchargement",
    icon: faDownload,
    disabled: false,
  },
  {
    id: "history",
    label: "Historique",
    icon: faClockRotateLeft,
    disabled: false,
  },
  // Détail exact de l'interface de paramètres : information non fournie.
  { id: "settings", label: "Paramètres", icon: faGear, disabled: true },
];
