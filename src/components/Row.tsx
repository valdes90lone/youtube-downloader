import { type formatArray } from "../types/download";
type RowProps = {
  selectedRow: Set<string>;
  toggleSelectRow: (id: string, formatArray: formatArray) => void;
  formatArray: formatArray;
};

function Row({ selectedRow, toggleSelectRow, formatArray }: RowProps) {
  if (formatArray.kind === "video") {
    return (
      <div className="flex justify-between border w-full border-base-300 p-2 border-x-0 border-t-0 overflow-hidden">
        <div className="flex items-center gap-2">
          <input
            checked={selectedRow.has(formatArray.id)}
            onChange={() => toggleSelectRow(formatArray.id, formatArray)}
            type="checkbox"
            className="checkbox checkbox-xs checkbox-primary"
          />
          <span>{formatArray.quality}</span>
        </div>
        <div>
          <span className="badge badge-soft badge-accent">
            {formatArray.extension}
          </span>
          <span className="badge badge-soft badge-info">
            {formatArray.fileSize}
          </span>
        </div>
      </div>
    );
  } else {
    return (
      <div className="flex justify-between border w-full border-base-300 p-2 border-x-0 border-t-0">
        <div className="flex items-center gap-2">
          <input
            checked={selectedRow.has(formatArray.id)}
            onChange={() => toggleSelectRow(formatArray.id, formatArray)}
            type="checkbox"
            className="checkbox checkbox-xs checkbox-primary"
          />
          <span>{formatArray.bitrate}</span>
        </div>
        <div>
          <span className="badge badge-soft badge-accent">
            {formatArray.extension}
          </span>
          <span className="badge badge-soft badge-info">
            {formatArray.fileSize}
          </span>
        </div>
      </div>
    );
  }
}
export default Row;
