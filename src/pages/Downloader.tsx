import { useState } from "react";
import type { FormEventHandler } from "react";

import Stepper from "../components/Stepper";
import DownloadForm from "../components/DownloadForm";
import VideoPreview from "../components/VideoPreview";
import FolderSelector from "../components/FolderSelector";

import type { MediaFormat, StepId } from "../types/download";
import type { FolderSelection } from "../types/folder";
import { MOCK_VIDEO } from "../data/downloadMock";
import { MOCK_FOLDERS } from "../data/folderMock";

function Downloader() {
  const [activeStep, setActiveStep] = useState<StepId>("url");
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<MediaFormat | null>(
    null,
  );
  const [selectedFolder, setSelectedFolder] = useState<FolderSelection | null>(
    null,
  );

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
      setActiveStep("formats");
    } else {
      setError("Impossible d'analyser cette URL. Vérifie le lien et réessaie.");
    }
    setIsAnalyzing(false);
  };

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-col items-center gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <Stepper currentStep={activeStep} />

      {activeStep === "url" && (
        <DownloadForm
          url={url}
          onUrlChange={handleUrlChange}
          onSubmit={handleAnalyze}
          isAnalyzing={isAnalyzing}
          error={error}
        />
      )}

      {activeStep === "formats" && (
        <VideoPreview
          videoInfo={MOCK_VIDEO}
          selectedFormat={selectedFormat}
          onFormatChange={setSelectedFormat}
          onContinue={() => {
            if (!selectedFormat) return;
            setActiveStep("folder");
          }}
        />
      )}

      {activeStep === "folder" && (
        <FolderSelector
          format={selectedFormat}
          selectedFolder={selectedFolder}
          folders={MOCK_FOLDERS}
          onFolderChange={setSelectedFolder}
          onContinue={() => setActiveStep("download")}
        />
      )}
    </main>
  );
}

export default Downloader;
