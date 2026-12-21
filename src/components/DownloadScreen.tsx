import { useState } from "react";
import DownloadSummary from "./DownloadSummary";
import type { MediaFormat, VideoInfo } from "../types/download";
import {
  faDownload,
  faFolderOpen,
  faFolder,
  faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

type DirectoryHandleLike = {
  name: string;
};

type PickerWindow = Window & {
  showDirectoryPicker?: () => Promise<DirectoryHandleLike>;
};

type DownloadScreenProps = {
  videoInfo: VideoInfo;
  selectedFormat: MediaFormat;
};

function DownloadScreen({ videoInfo, selectedFormat }: DownloadScreenProps) {
  const [selectedDirectory, setSelectedDirectory] =
    useState<DirectoryHandleLike | null>(null);
  const [destinationError, setDestinationError] = useState("");

  async function handleChooseDirectory() {
    const pickerWindow = window as PickerWindow;

    if (!pickerWindow.showDirectoryPicker) {
      setDestinationError(
        "La sélection de dossier n'est pas prise en charge par ce navigateur. Le téléchargement utilisera le dossier par défaut du navigateur.",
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

  return (
    <section className="w-full min-w-0 max-w-5xl">
      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl text-primary-content">
          <FontAwesomeIcon icon={faDownload} />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold sm:text-2xl">Prêt pour le téléchargement</h2>
          <p className="text-sm text-base-content/60">
            Vérifie les informations et choisis où enregistrer ton fichier.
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
              Facultatif : tu peux conserver le dossier de téléchargement habituel.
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
            <button type="button" className="btn btn-outline btn-sm" onClick={handleChooseDirectory}>
              <FontAwesomeIcon icon={faFolderOpen} />
              Choisir un dossier
            </button>
            {selectedDirectory && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleUseDefaultDirectory}>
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
    </section>
  );
}

export default DownloadScreen;
