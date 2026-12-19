import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolderOpen, faArrowRight } from "@fortawesome/free-solid-svg-icons";

import type { MediaFormat } from "../types/download";
import type { FolderOption, FolderSelection } from "../types/folder";
import FolderCard from "./FolderCard";
import FolderSummary from "./FolderSummary";

type FolderSelectorProps = {
  format: MediaFormat | null;
  selectedFolder: FolderSelection | null;
  folders: FolderOption[];
  onFolderChange: (folder: FolderSelection) => void;
  onContinue: () => void;
};

function FolderSelector({
  format,
  selectedFolder,
  folders,
  onFolderChange,
  onContinue,
}: FolderSelectorProps) {
  const [fileName, setFileName] = useState("ma-video");
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");

  const currentFolder = folders.find(
    (folder) => folder.id === selectedFolder?.folderId,
  );
  const visibleFolders = showAll ? folders : folders.slice(0, 2);

  function handleFolderSelect(folderId: string) {
    onFolderChange({ folderId, customName: fileName });
  }

  function handleContinue() {
    if (!selectedFolder || !fileName.trim()) {
      setError("Choisis un dossier et indique un nom de fichier.");
      return;
    }
    onContinue();
  }

  return (
    <section className="flex lg:w-160 flex-col gap-5 rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <FontAwesomeIcon
          icon={faFolderOpen}
          className="text-3xl text-primary"
        />
        <div>
          <h2 className="text-xl font-bold">Où enregistrer ta vidéo ?</h2>
          <p className="text-sm text-base-content/60">
            Choisis une destination et personnalise le nom du fichier.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Dossiers disponibles</h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Voir moins" : "Voir tout"}
          </button>
        </div>
        {visibleFolders.map((folder) => (
          <FolderCard
            key={folder.id}
            folder={folder}
            active={selectedFolder?.folderId === folder.id}
            onSelect={handleFolderSelect}
          />
        ))}
      </div>

      <label className="flex flex-col gap-2">
        <span className="font-semibold">Nom du fichier</span>
        <input
          className="input w-full"
          value={fileName}
          onChange={(event) => setFileName(event.target.value)}
          placeholder="Nom du fichier"
        />
        <span className="text-xs text-base-content/50">
          L'extension sera ajoutée automatiquement.
        </span>
      </label>

      <FolderSummary
        format={format}
        folder={currentFolder}
        fileName={fileName}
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
      >
        Continuer <FontAwesomeIcon icon={faArrowRight} />
      </button>
    </section>
  );
}

export default FolderSelector;
