import DownloadSummary from "./DownloadSummary";
import type { DownloadSummaryProps } from "./DownloadSummary";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function DownloadScreen({
  videoInfo,
  selectedFormat,
  folderInfo,
  folders,
}: DownloadSummaryProps) {
  return (
    <section className="w-full min-w-0">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-2xl text-primary-content">
          <FontAwesomeIcon icon={faDownload} />
        </span>

        <div className="flex min-w-0 flex-col">
          <span>
            Votre téléchargement est
            <span className="text-primary"> en cours</span>
          </span>
          <span className="text-sm text-base-content/60">
            Veuillez patienter pendant le téléchargement de votre fichier...
          </span>
        </div>
      </div>

      <DownloadSummary
        videoInfo={videoInfo}
        selectedFormat={selectedFormat}
        folderInfo={folderInfo}
        folders={folders}
      />
    </section>
  );
}

export default DownloadScreen;
