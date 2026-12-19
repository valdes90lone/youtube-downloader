import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolderOpen, faArrowRight } from "@fortawesome/free-solid-svg-icons";

import type { FolderSelectorProps } from "../types/folder";
import FolderCard from "./FolderCard";
import FolderSummary from "./FolderSummary";

const INVALID_FILE_NAME_CHARACTERS = /[<>:"/\\|?*\u0000-\u001F]/;

function FolderSelector({
  format,
  selectedFolder,
  folders,
  onFolderChange,
  onContinue,
}: FolderSelectorProps) {
  const [fileName, setFileName] = useState(
    selectedFolder?.customName ?? "ma-video",
  );
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");

  const currentFolder = folders.find(
    (folder) => folder.id === selectedFolder?.folderId,
  );
  const visibleFolders = showAll ? folders : folders.slice(0, 2);
  const trimmedFileName = fileName.trim();
  const isFileNameValid =
    trimmedFileName.length > 0 &&
    !INVALID_FILE_NAME_CHARACTERS.test(trimmedFileName);
  const canContinue = Boolean(format && currentFolder && isFileNameValid);

  function handleFolderSelect(folderId: string) {
    onFolderChange({ folderId, customName: trimmedFileName || fileName });
    setError("");
  }

  function handleFileNameChange(value: string) {
    setFileName(value);
    if (selectedFolder) {
      onFolderChange({ ...selectedFolder, customName: value });
    }

    if (!value.trim()) {
      setError("Le nom du fichier ne peut pas être vide.");
    } else if (INVALID_FILE_NAME_CHARACTERS.test(value.trim())) {
      setError("Le nom contient un caractère interdit.");
    } else {
      setError("");
    }
  }

  function handleContinue() {
    if (!format) {
      setError("Sélectionne d'abord un format.");
      return;
    }
    if (!currentFolder) {
      setError("Choisis un dossier de destination.");
      return;
    }
    if (!isFileNameValid) {
      setError("Saisis un nom de fichier valide.");
      return;
    }

    onFolderChange({
      folderId: currentFolder.id,
      customName: trimmedFileName,
    });
    onContinue();
  }

  return (
    <section className="mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-5 rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <FontAwesomeIcon
          icon={faFolderOpen}
          className="shrink-0 text-3xl text-primary"
        />
        <div className="min-w-0">
          <h2 className="text-xl font-bold">Où enregistrer ta vidéo ?</h2>
          <p className="text-sm text-base-content/60">
            Choisis une destination et personnalise le nom du fichier.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">Dossiers disponibles</h3>
          {folders.length > 2 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm shrink-0"
              onClick={() => setShowAll((previous) => !previous)}
            >
              {showAll ? "Voir moins" : "Voir tout"}
            </button>
          )}
        </div>

        {visibleFolders.length > 0 ? (
          visibleFolders.map((folder) => (
            <FolderCard
              key={folder.id}
              folder={folder}
              active={selectedFolder?.folderId === folder.id}
              onSelect={handleFolderSelect}
            />
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-base-300 p-4 text-sm text-base-content/60">
            Aucun dossier de destination n'est disponible.
          </p>
        )}
      </div>

      <label className="flex flex-col gap-2">
        <span className="font-semibold">Nom du fichier</span>
        <input
          className="input w-full"
          value={fileName}
          onChange={(event) => handleFileNameChange(event.target.value)}
          placeholder="Nom du fichier"
          aria-invalid={Boolean(error && !isFileNameValid)}
        />
        <span className="text-xs text-base-content/50">
          L'extension sera ajoutée automatiquement.
        </span>
      </label>

      <FolderSummary
        format={format}
        folder={currentFolder}
        fileName={trimmedFileName}
      />

      {error && (
        <p role="alert" className="alert alert-error">
          {error}
        </p>
      )}

      <button
        type="button"
        className="btn btn-primary self-end"
        onClick={handleContinue}
        disabled={!canContinue}
      >
        Continuer <FontAwesomeIcon icon={faArrowRight} />
      </button>
    </section>
  );
}

export default FolderSelector;
