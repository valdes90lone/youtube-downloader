import type { MediaFormat } from "../types/download";
import type { FolderOption } from "../types/folder";

type FolderSummaryProps = {
  format: MediaFormat | null;
  folder: FolderOption | undefined;
  fileName: string;
};

function FolderSummary({ format, folder, fileName }: FolderSummaryProps) {
  if (!format)
    return <div className="alert alert-error">Pas de format disponible</div>;
  return (
    <aside className="rounded-xl border border-base-300 bg-base-100 p-4">
      <h3 className="mb-3 font-semibold">Récapitulatif</h3>
      <p className="text-sm">
        Format : {"kind" in format ? format.extension : "Non sélectionné"}
      </p>
      <p className="text-sm">
        Fichier : {fileName}.{format?.extension}
      </p>
      <p className="break-all text-sm">
        Destination : {folder?.path ?? "Aucun dossier"}
      </p>
    </aside>
  );
}

export default FolderSummary;
