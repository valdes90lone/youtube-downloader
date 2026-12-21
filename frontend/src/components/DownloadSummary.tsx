import type { MediaFormat, VideoInfo } from "../types/download";
import VideoScreen from "./VideoScreen";
import {
  faFile,
  faFileVideo,
  faFileAudio,
  faGaugeHigh,
  faHardDrive,
  faClock,
  faFilm,
  faMusic,
  faFolder,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export type DownloadSummaryProps = {
  videoInfo: VideoInfo;
  selectedFormat: MediaFormat;
  destinationName: string;
  isCustomDestination: boolean;
  fileName: string;
};

function DownloadSummary({
  videoInfo,
  selectedFormat,
  destinationName,
  isCustomDestination,
  fileName,
}: DownloadSummaryProps) {
  const isVideo = selectedFormat.kind === "video";
  const formatLabel = isVideo
    ? `Vidéo · ${selectedFormat.quality}`
    : `Audio · ${selectedFormat.bitrate}`;
  const detailLabel = isVideo ? selectedFormat.resolution : selectedFormat.bitrate;
  const formatIcon = isVideo ? faFileVideo : faFileAudio;

  const details = [
    {
      label: "Nom du fichier",
      value: fileName,
      icon: faFile,
    },
    {
      label: "Type",
      value: isVideo ? "Vidéo" : "Audio",
      icon: isVideo ? faFilm : faMusic,
    },
    {
      label: "Format",
      value: selectedFormat.extension.toUpperCase(),
      icon: faFile,
    },
    {
      label: isVideo ? "Qualité" : "Débit",
      value: detailLabel,
      icon: faGaugeHigh,
    },
    {
      label: "Taille estimée",
      value: selectedFormat.fileSize,
      icon: faHardDrive,
    },
    {
      label: "Durée",
      value: videoInfo.duration,
      icon: faClock,
    },
  ];

  return (
    <section className="mt-6 grid w-full min-w-0 grid-cols-1 gap-4 rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-5 lg:grid-cols-2 lg:gap-6">
      <div className="min-w-0">
        <div className="mb-3 flex items-center gap-2">
          <FontAwesomeIcon icon={faFilm} className="text-primary" />
          <h3 className="font-semibold">Vidéo sélectionnée</h3>
        </div>
        <VideoScreen {...videoInfo} />
      </div>

      <div className="min-w-0 rounded-xl border border-base-300 bg-base-100 p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="font-semibold">Récapitulatif</h3>
          <span className="badge badge-primary badge-soft">
            <FontAwesomeIcon icon={formatIcon} />
            {formatLabel}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {details.map((item) => (
            <span key={item.label} className="badge badge-outline h-auto min-h-8 gap-2 px-3 py-2">
              <FontAwesomeIcon icon={item.icon} className="text-primary" />
              <span className="text-base-content/60">{item.label} :</span>
              <strong>{item.value}</strong>
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-xl bg-base-200 p-3">
          <FontAwesomeIcon icon={faFolder} className="mt-1 text-primary" />
          <div className="min-w-0">
            <p className="text-xs text-base-content/60">Destination</p>
            <p className="break-all text-sm font-medium">{destinationName}</p>
            <span className={isCustomDestination ? "badge badge-success badge-sm mt-1" : "badge badge-ghost badge-sm mt-1"}>
              {isCustomDestination ? "Dossier choisi" : "Dossier par défaut"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DownloadSummary;
