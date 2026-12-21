import { useState } from "react";
import {
  faFolder,
  faFolderOpen,
  faCircleInfo,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

type DirectoryHandleLike = { name: string };
type PickerWindow = Window & {
  showDirectoryPicker?: () => Promise<DirectoryHandleLike>;
};

type FolderSelectorProps = {
  selectedDirectoryName: string | null;
  onDirectoryChange: (directoryName: string | null) => void;
  onContinue: () => void;
};

function FolderSelector({
  selectedDirectoryName,
  onDirectoryChange,
  onContinue,
}: FolderSelectorProps) {
  const [error, setError] = useState("");

  async function handleChooseDirectory() {
    const pickerWindow = window as PickerWindow;

    if (!pickerWindow.showDirectoryPicker) {
      setError(
        "La sélection de dossier n'est pas prise en charge par ce navigateur. Tu peux continuer avec le dossier de téléchargement par défaut.",
      );
      return;
    }

    try {
      const directory = await pickerWindow.showDirectoryPicker();
      onDirectoryChange(directory.name);
      setError("");
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      setError("Impossible d'accéder à ce dossier. Essaie de nouveau.");
    }
  }

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 rounded-2xl border border-base-300 bg-base-200 p-4 shadow-xl sm:p-6 lg:p-8">
      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl text-primary-content">
          <FontAwesomeIcon icon={faFolderOpen} />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold sm:text-2xl">Choisir la destination</h2>
          <p className="text-sm text-base-content/60">
            Sélectionne où enregistrer ton fichier ou conserve le dossier habituel.
          </p>
        </div>
      </header>

      <div className="rounded-xl border border-base-300 bg-base-100 p-4 sm:p-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-2xl text-primary">
            <FontAwesomeIcon icon={faFolder} />
          </span>
          <div className="min-w-0">
            <p className="font-semibold">
              {selectedDirectoryName ?? "Téléchargements (par défaut)"}
            </p>
            <span className={selectedDirectoryName ? "badge badge-success badge-sm mt-2" : "badge badge-ghost badge-sm mt-2"}>
              {selectedDirectoryName ? "Dossier personnalisé" : "Destination du navigateur"}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" className="btn btn-outline" onClick={handleChooseDirectory}>
            <FontAwesomeIcon icon={faFolderOpen} />
            Choisir un dossier
          </button>
          {selectedDirectoryName && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                onDirectoryChange(null);
                setError("");
              }}
            >
              Utiliser par défaut
            </button>
          )}
        </div>
        {error && (
          <p role="status" className="mt-4 flex items-start gap-2 text-sm text-warning">
            <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}
      </div>

      <div className="flex justify-center">
        <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={onContinue}>
          Continuer
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </section>
  );
}

export default FolderSelector;
