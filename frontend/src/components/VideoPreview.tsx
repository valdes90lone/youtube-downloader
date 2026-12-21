import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { MediaFormat, VideoInfo } from "../types/download";
import {
  faArrowRight,
  faFileAudio,
  faVideo,
} from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import Row from "./Row";
import VideoScreen from "./VideoScreen";

type VideoPreviewProps = {
  videoInfo: VideoInfo | null;
  selectedFormat: MediaFormat | null;
  onFormatChange: (format: MediaFormat | null) => void;
  onContinue: () => void;
};

type Option = "video" | "audio";

function VideoPreview({
  videoInfo,
  selectedFormat,
  onFormatChange,
  onContinue,
}: VideoPreviewProps) {
  const [display, setDisplay] = useState<Option>("video");

  function toggleSelectRow(format: MediaFormat) {
    if (selectedFormat?.id === format.id) {
      onFormatChange(null);
    } else {
      onFormatChange(format);
    }
  }

  if (!videoInfo) return null;

  const visibleFormats =
    display === "video" ? videoInfo.videoFormats : videoInfo.audioFormats;

  return (
    <section className="mx-auto flex w-full min-w-0 max-w-4xl flex-col justify-center gap-4 rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-5">
      <VideoScreen {...videoInfo} />

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={[
              "btn",
              display === "video" ? "btn-primary" : "btn-soft",
            ].join(" ")}
            aria-pressed={display === "video"}
            onClick={() => setDisplay("video")}
          >
            <FontAwesomeIcon icon={faVideo} />
            <span>Vidéo</span>
          </button>

          <button
            type="button"
            className={[
              "btn",
              display === "audio" ? "btn-primary" : "btn-soft",
            ].join(" ")}
            aria-pressed={display === "audio"}
            onClick={() => setDisplay("audio")}
          >
            <FontAwesomeIcon icon={faFileAudio} />
            <span>Audio</span>
          </button>
        </div>

        <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-base-300">
          {visibleFormats.length > 0 ? (
            visibleFormats.map((format) => (
              <Row
                key={format.id}
                format={format}
                selected={selectedFormat?.id === format.id}
                onToggle={toggleSelectRow}
              />
            ))
          ) : (
            <p className="p-4 text-sm text-base-content/60">
              Aucun format {display === "video" ? "vidéo" : "audio"} disponible.
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary self-end"
        disabled={!selectedFormat}
        onClick={onContinue}
      >
        <span>Continuer</span>
        <FontAwesomeIcon icon={faArrowRight} />
      </button>
    </section>
  );
}

export default VideoPreview;
