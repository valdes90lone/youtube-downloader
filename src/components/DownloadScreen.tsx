import { useEffect, useMemo, useState } from "react";
import DownloadSummary from "./DownloadSummary";
import type { MediaFormat, VideoInfo } from "../types/download";
import {
  faDownload,
  faFolderOpen,
  faFolder,
  faCircleInfo,
  faCircleCheck,
  faCircleXmark,
  faRotateRight,
  faStop,
  faGaugeHigh,
  faClock,
  faHardDrive,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

type DirectoryHandleLike = {
  name: string;
};

type PickerWindow = Window & {
  showDirectoryPicker?: () => Promise<DirectoryHandleLike>;
};

type DownloadStatus = "idle" | "downloading" | "completed" | "cancelled";

type DownloadScreenProps = {
  videoInfo: VideoInfo;
  selectedFormat: MediaFormat;
};

function getSizeInMb(fileSize: string): number {
  const match = fileSize.match(/[\d.,]+/);
  if (!match) return 0;
  const value = Number(match[0].replace(",", "."));
  if (!Number.isFinite(value)) return 0;
  return fileSize.toUpperCase().includes("GB") ? value * 1024 : value;
}

function formatSize(sizeInMb: number): string {
  if (sizeInMb >= 1024) return `${(sizeInMb / 1024).toFixed(2)} GB`;
  return `${sizeInMb.toFixed(1)} MB`;
}

function formatTime(seconds: number): string {
  if (seconds <= 0) return "0 s";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.ceil(seconds % 60);
  return minutes > 0 ? `${minutes} min ${remainingSeconds} s` : `${remainingSeconds} s`;
}

function DownloadScreen({ videoInfo, selectedFormat }: DownloadScreenProps) {
  const [selectedDirectory, setSelectedDirectory] =
    useState<DirectoryHandleLike | null>(null);
  const [destinationError, setDestinationError] = useState("");
  const [status, setStatus] = useState<DownloadStatus>("idle");
  const [percentage, setPercentage] = useState(0);

  const totalSize = useMemo(
    () => getSizeInMb(selectedFormat.fileSize),
    [selectedFormat.fileSize],
  );
  const downloadedSize = (totalSize * percentage) / 100;
  const speed = status === "downloading" ? 3.2 : 0;
  const remainingTime =
    speed > 0 ? ((totalSize - downloadedSize) / speed) : 0;
  const fileName = `${videoInfo.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-|-$/g, "")}.${selectedFormat.extension}`;

  useEffect(() => {
    if (status !== "downloading") return;

    if (percentage >= 100) {
      setStatus("completed");
      return;
    }

    const timer = window.setTimeout(() => {
      setPercentage((current) => Math.min(current + 2, 100));
    }, 250);

    return () => window.clearTimeout(timer);
  }, [percentage, status]);

  async function handleChooseDirectory() {
    const pickerWindow = window as PickerWindow;

    if (!pickerWindow.showDirectoryPicker) {
      setDestinationError(
        "La sélection de dossier n'est pas prise en charge par ce navigateur. Le téléchargement réel utilisera la destination configurée par le navigateur.",
      );
      return;
    }

    try {
      const directory = await pickerWindow.showDirectoryPicker();
      setSelectedDirectory(directory);
      setDestinationError("");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setDestinationError("Impossible d'accéder à ce dossier.");
    }
  }

  function handleUseDefaultDirectory() {
    setSelectedDirectory(null);
    setDestinationError("");
  }

  function handleStartDownload() {
    setPercentage(0);
    setStatus("downloading");
  }

  function handleCancelDownload() {
    setStatus("cancelled");
  }

  const isDownloading = status === "downloading";
  const isCompleted = status === "completed";
  const isCancelled = status === "cancelled";

  return (
    <section className="w-full min-w-0 max-w-5xl">
      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl text-primary-content">
          <FontAwesomeIcon icon={faDownload} />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold sm:text-2xl">Prêt pour le téléchargement</h2>
          <p className="text-sm text-base-content/60">
            Vérifie les informations, définis la destination et lance le téléchargement.
          </p>
        </div>
      </header>

      <DownloadSummary
        videoInfo={videoInfo}
        selectedFormat={selectedFormat}
        destinationName={selectedDirectory?.name ?? "Téléchargements (par défaut)"}
        isCustomDestination={selectedDirectory !== null}
      />

      <section className="mt-5 rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FontAwesomeIcon icon={faFolderOpen} />
          </span>
          <div>
            <h3 className="font-semibold">Dossier de destination</h3>
            <p className="text-sm text-base-content/60">
              Facultatif : conserve la destination habituelle ou choisis un dossier.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <FontAwesomeIcon icon={faFolder} className="shrink-0 text-primary" />
            <span className="break-all">{selectedDirectory?.name ?? "Téléchargements (par défaut)"}</span>
            <span className={selectedDirectory ? "badge badge-success badge-sm" : "badge badge-ghost badge-sm"}>
              {selectedDirectory ? "Personnalisé" : "Par défaut"}
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleChooseDirectory}
              disabled={isDownloading}
            >
              <FontAwesomeIcon icon={faFolderOpen} />
              Choisir un dossier
            </button>
            {selectedDirectory && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleUseDefaultDirectory}
                disabled={isDownloading}
              >
                Utiliser par défaut
              </button>
            )}
          </div>
        </div>

        {destinationError && (
          <p role="status" className="mt-3 text-sm text-warning">
            <FontAwesomeIcon icon={faCircleInfo} className="mr-2" />
            {destinationError}
          </p>
        )}
      </section>

      <section
        className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-6"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">Progression du téléchargement</h3>
            <p className="mt-1 break-all text-sm text-base-content/60">{fileName}</p>
          </div>
          <span
            className={
              isCompleted
                ? "badge badge-success gap-2"
                : isCancelled
                  ? "badge badge-warning gap-2"
                  : isDownloading
                    ? "badge badge-info gap-2"
                    : "badge badge-ghost gap-2"
            }
          >
            {isCompleted ? (
              <FontAwesomeIcon icon={faCircleCheck} />
            ) : isCancelled ? (
              <FontAwesomeIcon icon={faCircleXmark} />
            ) : (
              <FontAwesomeIcon icon={faDownload} />
            )}
            {isCompleted
              ? "Terminé"
              : isCancelled
                ? "Annulé"
                : isDownloading
                  ? "En cours"
                  : "En attente"}
          </span>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-base-content/60">Avancement</span>
            <strong className="tabular-nums">{percentage}%</strong>
          </div>
          <progress
            className={`progress w-full ${isCompleted ? "progress-success" : "progress-primary"}`}
            value={percentage}
            max="100"
            aria-label="Progression du téléchargement"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-base-200 p-3">
            <p className="flex items-center gap-2 text-xs text-base-content/60">
              <FontAwesomeIcon icon={faHardDrive} /> Taille téléchargée
            </p>
            <p className="mt-1 font-semibold tabular-nums">
              {formatSize(downloadedSize)} / {selectedFormat.fileSize}
            </p>
          </div>
          <div className="rounded-xl bg-base-200 p-3">
            <p className="flex items-center gap-2 text-xs text-base-content/60">
              <FontAwesomeIcon icon={faGaugeHigh} /> Vitesse
            </p>
            <p className="mt-1 font-semibold tabular-nums">
              {isDownloading ? "3.2 MB/s" : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-base-200 p-3">
            <p className="flex items-center gap-2 text-xs text-base-content/60">
              <FontAwesomeIcon icon={faClock} /> Temps restant estimé
            </p>
            <p className="mt-1 font-semibold tabular-nums">
              {isDownloading ? formatTime(remainingTime) : "—"}
            </p>
          </div>
        </div>

        {isCompleted && (
          <p className="mt-4 flex items-center gap-2 text-sm text-success">
            <FontAwesomeIcon icon={faCircleCheck} />
            Simulation terminée. Aucun fichier réel n'a été téléchargé.
          </p>
        )}
        {isCancelled && (
          <p className="mt-4 text-sm text-warning">
            Le téléchargement simulé a été annulé. Tu peux le relancer.
          </p>
        )}
        {status === "idle" && (
          <p className="mt-4 flex items-start gap-2 text-sm text-base-content/60">
            <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 shrink-0" />
            Le téléchargement est actuellement simulé côté interface. Le branchement au service backend sera nécessaire pour récupérer un vrai fichier.
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {isDownloading ? (
            <button
              type="button"
              className="btn btn-outline btn-error"
              onClick={handleCancelDownload}
            >
              <FontAwesomeIcon icon={faStop} />
              Annuler
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStartDownload}
            >
              <FontAwesomeIcon icon={isCompleted || isCancelled ? faRotateRight : faDownload} />
              {isCompleted || isCancelled ? "Recommencer" : "Démarrer le téléchargement"}
            </button>
          )}
        </div>
      </section>
    </section>
  );
}

export default DownloadScreen;
