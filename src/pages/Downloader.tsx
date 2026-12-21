import { useState } from "react";
import type { FormEventHandler } from "react";

import Stepper from "../components/Stepper";
import DownloadForm from "../components/DownloadForm";
import VideoPreview from "../components/VideoPreview";
import FolderSelector from "../components/FolderSelector";

import type { MediaFormat, StepNumber } from "../types/download";
import type { FolderSelection } from "../types/folder";
import { MOCK_VIDEO } from "../data/downloadMock";
import { MOCK_FOLDERS } from "../data/folderMock";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";

function Downloader() {
  const [activeStep, setActiveStep] = useState<StepNumber>(1);
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<MediaFormat | null>(
    null,
  );
  const [selectedFolder, setSelectedFolder] = useState<FolderSelection | null>(
    null,
  );

  console.log(url && selectedFolder && selectedFormat);

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setError(null);
  };

  const handleAnalyze: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!url.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const isYouTubeUrl = (() => {
      try {
        const hostname = new URL(url).hostname;
        return (
          hostname === "youtube.com" ||
          hostname.endsWith(".youtube.com") ||
          hostname === "youtu.be"
        );
      } catch {
        return false;
      }
    })();

    if (isYouTubeUrl) {
      setActiveStep(2);
    } else {
      setError("Impossible d'analyser cette URL. Vérifie le lien et réessaie.");
    }
    setIsAnalyzing(false);
  };

  console.log(
    (url !== undefined &&
      selectedFormat !== undefined &&
      selectedFolder !== undefined)
  );
  return (
    <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-col items-center gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <Stepper currentStep={activeStep} />

      {activeStep === 1 && (
        <DownloadForm
          url={url}
          onUrlChange={handleUrlChange}
          onSubmit={handleAnalyze}
          isAnalyzing={isAnalyzing}
          error={error}
        />
      )}

      {activeStep === 2 && (
        <VideoPreview
          videoInfo={MOCK_VIDEO}
          selectedFormat={selectedFormat}
          onFormatChange={setSelectedFormat}
          onContinue={() => {
            if (!selectedFormat) return;
            setActiveStep(3);
          }}
        />
      )}

      {activeStep === 3 && (
        <FolderSelector
          format={selectedFormat}
          selectedFolder={selectedFolder}
          folders={MOCK_FOLDERS}
          onFolderChange={setSelectedFolder}
          onContinue={() => setActiveStep(4)}
        />
      )}

      <div className="flex gap-4">
        <button
          className="btn btn-primary w-10 h-10 rounded-[50%]"
          onClick={() =>
            activeStep > 1
              ? setActiveStep((step) => (step - 1) as StepNumber)
              : alert("Careful ! You can't come back")
          }
          
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <button
          className="btn btn-primary w-10 h-10 rounded-[50%]"
          onClick={() =>
            activeStep < 4
              ? setActiveStep((step) => (step + 1) as StepNumber)
              : setActiveStep(1)
          }
          
        >
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </main>
  );
}

export default Downloader;
