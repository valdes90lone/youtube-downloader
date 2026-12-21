import type { MediaFormat } from "../types/download";
import type { FolderSelection } from "../types/folder";

type FolderSummaryProps = {
  format: MediaFormat | null;
  folder: FolderSelection | undefined;
  fileName: string;
};

function FolderSummary({ format, folder, fileName }: FolderSummaryProps) {
  const formatDescription = !format
    ? "Aucun format sélectionné"
    : format.kind === "video"
      ? `Vidéo · ${format.quality} · ${format.resolution}`
      : `Audio · ${format.bitrate}`;

  return (
    <aside className="rounded-xl border border-base-300 bg-base-100 p-4">
      <h3 className="mb-3 font-semibold">Récapitulatif</h3>
      <p className="text-sm">Format : {formatDescription}</p>
      <p className="text-sm">
        Fichier : {fileName || "Nom à définir"}
        {format && fileName ? `.${format.extension}` : ""}
      </p>
      <p className="break-all text-sm">
        Destination : {folder?.folderId ?? "Aucun dossier sélectionné"}
      </p>
      {format && (
        <p className="text-sm text-base-content/60">
          Taille estimée : {format.fileSize}
        </p>
      )}
    </aside>
  );
}

export default FolderSummary;
