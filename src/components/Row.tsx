import type { MediaFormat } from "../types/download";

type RowProps = {
  format: MediaFormat;
  selected: boolean;
  onToggle: (format: MediaFormat) => void;
};

function Row({ format, selected, onToggle }: RowProps) {
  const isVideo = format.kind === "video";

  return (
    <div className="flex justify-between items-center border border-base-300 p-3 border-x-0 border-t-0">
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onToggle(format)}
          className="checkbox checkbox-xs checkbox-primary"
        />

        <span>
          {isVideo
            ? `${format.quality} `
            : format.bitrate}
        </span>
      </div>

      <div className="flex gap-2 flex-wrap">
        {isVideo && (
          <span className="badge badge-soft badge-info">
            {format.hasAudio ? "Avec audio" : "Vidéo seule"}
          </span>
        )}

        <span className="badge badge-soft badge-accent">
          {format.extension}
        </span>

        <span className="badge badge-soft badge-info">
          {format.fileSize}
        </span>
      </div>
    </div>
  );
}

export default Row;