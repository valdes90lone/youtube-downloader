import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  type AudioFormat,
  type VideoFormat,
  type VideoInfo,
} from "../types/download";
import {
  faArrowRight,
  faFileAudio,
  faVideo,
} from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";

type VideoPreviewProps = VideoInfo;
type Option = "video" | "audio";

function VideoPreview(props: VideoPreviewProps,) {
  const [display, setDisplay] = useState<Option>("video");
  const [selectedRow, setSelectedRow] = useState<Set<string>>(new Set());

  function toggleSelectRow(id: string) {
    const selected = new Set(selectedRow);
    if (selected.size > 0) {
      selected.clear();
      selected.add(id);
    } else {
      selected.add(id);
    }
    console.log(selected);
    
    setSelectedRow(selected);
  }
  function Row(props: VideoFormat | AudioFormat) {
    if (props.kind === "video") {
      
      
      return (
        <div className="flex justify-between border w-full border-base-300 p-2 border-x-0 border-t-0 overflow-hidden">
          <div className="flex items-center gap-2">
            <input
              checked={selectedRow.has(props.id)}
              onChange={() => toggleSelectRow(props.id)}
              type="checkbox"
              className="checkbox checkbox-xs checkbox-primary"
            />
            <span>{props.quality}</span>
          </div>
          <div>
            <span className="badge badge-soft badge-accent">
              {props.extension}
            </span>
            <span className="badge badge-soft badge-info">
              {props.fileSize}
            </span>
          </div>
        </div>
      );
    } else {
      return (
        <div className="flex justify-between border w-full border-base-300 p-2 border-x-0 border-t-0">
          <div className="flex items-center gap-2">
            <input
              checked={selectedRow.has(props.id)}
              onChange={() => toggleSelectRow(props.id)}
              type="checkbox"
              className="checkbox checkbox-xs checkbox-primary"
            />
            <span>{props.bitrate}</span>
          </div>
          <div>
            <span className="badge badge-soft badge-accent">
              {props.extension}
            </span>
            <span className="badge badge-soft badge-info">
              {props.fileSize}
            </span>
          </div>
        </div>
      );
    }
  }
  return (
    <div className="bg-base-200 border p-5 flex flex-col rounded-2xl border-base-300  justify-center gap-4">
      <div className="flex flex-col lg:flex-row gap-3">
        <img
          src={props.thumbnailUrl}
          alt=""
          className="w-50 rounded-2xl shadow-2xl transition-transform duration-400  cursor-pointer hover:scale-105 "
        />
        <div className="flex flex-col gap-3 items-center justify-center">
          <span className="font-semibold block">{props.title}</span>
          <div className="flex gap-2 flex-wrap">
            <span className=" badge badge-primary badge-soft">
              {props.duration}
            </span>

            <span className="badge badge-accent">{props.author}</span>
            <span className="badge badge-error badge-soft">
              {props.platform}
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
              {props.videoFormats.map((row) => {
                return <Row {...row} key={row.id} />;
              })}
            </div>
          ) : (
            <div>
              {props.audioFormats.map((row) => {
                return <Row {...row} key={row.id} />;
              })}
            </div>
          )}
        </div>
      </div>

      <button
        className="flex items-center gap-1 btn btn-primary self-end"
        disabled={!selectedRow.size}
      >
        <span>Continuer</span>
        <FontAwesomeIcon icon={faArrowRight} />
      </button>
    </div>
  );
}

export default VideoPreview;
