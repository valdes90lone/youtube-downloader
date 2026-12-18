import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type formatArray, type VideoInfo } from "../types/download";
import {
  faArrowRight,
  faFileAudio,
  faVideo,
} from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import Row from "./Row";

type VideoPreviewProps = {
  videoInfo: VideoInfo | null;
  format: formatArray | null;
  onFormatChange: (format: formatArray) => void;
  onContinue: () => void;
};
type Option = "video" | "audio";

function VideoPreview({
  videoInfo,
  format,
  onFormatChange,
  onContinue,
}: VideoPreviewProps) {
  const [display, setDisplay] = useState<Option>("video");
  const [selectedRow, setSelectedRow] = useState<Set<string>>(new Set());

  function toggleSelectRow(id: string, f: formatArray) {
    const selected = new Set(selectedRow);
    const isSelected = f?.id === id;
    console.log(isSelected);

    if (selected.size > 0) {
      selected.clear();
      selected.add(id);
    } else {
      selected.add(id);
    }
    setSelectedRow(selected);
    if (isSelected) {
      onFormatChange(f);
      console.log(format);
    }
  }

  return (
    <div className="bg-base-200 border p-5 flex flex-col rounded-2xl border-base-300  justify-center gap-4">
      <div className="flex flex-col lg:flex-row gap-3">
        <img
          src={videoInfo?.thumbnailUrl}
          alt=""
          className="w-50 rounded-2xl shadow-2xl transition-transform duration-400  cursor-pointer hover:scale-105 "
        />
        <div className="flex flex-col gap-3 items-center justify-center">
          <span className="font-semibold block">{videoInfo?.title}</span>
          <div className="flex gap-2 flex-wrap">
            <span className=" badge badge-primary badge-soft">
              {videoInfo?.duration}
            </span>

            <span className="badge badge-accent">{videoInfo?.author}</span>
            <span className="badge badge-error badge-soft">
              {videoInfo?.platform}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <button
            className={[
              "btn btn-soft",
              display === "video" && "btn btn-primary",
            ].join("")}
            onClick={() => setDisplay("video")}
          >
            <FontAwesomeIcon icon={faVideo} />
            <span>Video</span>
          </button>
          <button
            className={[
              "btn btn-soft",
              display === "audio" && "btn btn-primary",
            ].join("")}
            onClick={() => setDisplay("audio")}
          >
            <FontAwesomeIcon icon={faFileAudio} />
            <span>Audio</span>
          </button>
        </div>

        <div className="flex flex-col border rounded-2xl border-base-300">
          {display === "video" ? (
            <div>
              {videoInfo?.videoFormats.map((row) => {
                return (
                  <Row
                    selectedRow={selectedRow}
                    formatArray={row}
                    toggleSelectRow={toggleSelectRow}
                    key={row.id}
                  />
                );
              })}
            </div>
          ) : (
            <div>
              {videoInfo?.audioFormats.map((row) => {
                return (
                  <Row
                    selectedRow={selectedRow}
                    formatArray={row}
                    toggleSelectRow={toggleSelectRow}
                    key={row.id}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      <button
        className="flex items-center gap-1 btn btn-primary self-end"
        disabled={!selectedRow.size}
        onClick={onContinue}
      >
        <span>Continuer</span>
        <FontAwesomeIcon icon={faArrowRight} />
      </button>
    </div>
  );
}

export default VideoPreview;
