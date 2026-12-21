import type { MediaFormat } from "../types/download";
import type { FolderOption } from "../types/folder";

type FolderSummaryProps = {
  format: MediaFormat | null;
  folder: FolderOption | undefined;
  fileName: string;
};

function FolderSummary({ format, folder, fileName }: FolderSummaryProps) {
  const formatDescription = !format
    ? "Aucun format sélectionné"
    : format.kind === "video"
      ? `Vidéo · ${format.quality} · ${format.resolution}`
      : `Audio · ${format.bitrate}`;

  return (
    <aside className="min-w-0 rounded-xl border border-base-300 bg-base-100 p-4">
      <h3 className="mb-3 font-semibold">Récapitulatif</h3>
      <p className="text-sm">Format : {formatDescription}</p>
      <p className="text-sm break-all">
        Fichier : {fileName || "Nom à définir"}
        {format && fileName ? `.${format.extension}` : ""}
      </p>
      <p className="break-all text-sm">
        Destination : {folder?.path ?? "Aucun dossier sélectionné"}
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
