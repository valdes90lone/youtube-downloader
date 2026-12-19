import type { FolderOption } from "../types/folder";

type FolderCardProps = {
  folder: FolderOption;
  active: boolean;
  onSelect: (folderId: string) => void;
};

function FolderCard({ folder, active, onSelect }: FolderCardProps) {
  return (
    <button
      type="button"
      className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${active ? "border-primary bg-primary/10" : "border-base-300 bg-base-100"}`}
      onClick={() => onSelect(folder.id)}
    >
      <span className="flex min-w-0 flex-col gap-1">
        <strong>{folder.name}</strong>
        <small className="truncate text-base-content/60">{folder.path}</small>
        <small className="text-base-content/50">
          {folder.availableSpace} disponibles
        </small>
      </span>

      <div className="flex gap-2 flex-col">
        {folder.isDefault && (
          <span className="badge badge-primary">Par défaut</span>
        )}
        {active && <span className="badge badge-success">Sélectionné</span>}
      </div>
    </button>
  );
}

export default FolderCard;
