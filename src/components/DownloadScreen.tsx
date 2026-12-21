import DownloadSummary from "./DownloadSummary";
import type { DownloadSummaryProps } from "./DownloadSummary";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface DownloadScreenProps extends DownloadSummaryProps {
  name: string;
}

function DownloadScreen(props: DownloadScreenProps) {
  return (
    <section>
      <div className="flex items-center gap-2">
        <i className="flex bg-primary h-12 w-12 text-2xl rounded-[50%] justify-center items-center">
          <FontAwesomeIcon icon={faDownload} />
        </i>

        <div className="flex flex-col">
          <span>
            Votre téléchargement est
            <span className="text-primary"> en cours</span>
          </span>
          <span className="text-sm">
            Veilllez patientez pendant le téléchargement de votre fichier...
          </span>
        </div>
      </div>
      <DownloadSummary
        videoInfo={props.videoInfo}
        folderInfo={props.folderInfo}
      />
    </section>
  );
}

export default DownloadScreen;
