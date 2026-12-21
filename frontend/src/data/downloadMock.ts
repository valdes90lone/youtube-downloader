import { type WorkflowStep } from "../types/download";
import {
  faDownload,
  faLink,
  faSliders,
  faFolderOpen,
  faClockRotateLeft,
  faGear,
  faListCheck,
} from "@fortawesome/free-solid-svg-icons";

export const WORKFLOW_STEPS: WorkflowStep[] = [
  { id: "url", number: 1, label: "URL", description: "Lien de la vidéo", icon: faLink },
  { id: "formats", number: 2, label: "Formats", description: "Choix du format", icon: faSliders },
  { id: "folder", number: 3, label: "Dossier", description: "Destination du fichier", icon: faFolderOpen },
  { id: "download", number: 4, label: "Téléchargement", description: "Progression du téléchargement", icon: faDownload },
];

export const NAV_ITEMS = [
  { id: "downloader", label: "Télécharger", icon: faDownload },
  { id: "active", label: "Téléchargements en cours", icon: faListCheck },
  { id: "history", label: "Historique", icon: faClockRotateLeft },
  { id: "settings", label: "Paramètres", icon: faGear },
] as const;
