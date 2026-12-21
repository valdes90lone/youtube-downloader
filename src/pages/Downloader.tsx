import { useState } from "react";
import type { FormEventHandler } from "react";

import Stepper from "../components/Stepper";
import DownloadForm from "../components/DownloadForm";
import VideoPreview from "../components/VideoPreview";
import FolderSelector from "../components/FolderSelector";
import DownloadScreen from "../components/DownloadScreen";

import type { MediaFormat, StepNumber } from "../types/download";
import { MOCK_VIDEO } from "../data/downloadMock";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

function createDefaultFileName(title: string, extension: string): string {
  const safeTitle = title
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${safeTitle}.${extension}`;
}

function Downloader() {
  const [activeStep, setActiveStep] = useState<StepNumber>(1);
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<MediaFormat | null>(
    () => MOCK_VIDEO.videoFormats.find((format) => format.quality === "720p") ?? null
  );
  const [selectedDirectoryName, setSelectedDirectoryName] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState("");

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
        return hostname === "youtube.com" || hostname.endsWith(".youtube.com") || hostname === "youtu.be";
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

  const defaultFileName = selectedFormat
    ? createDefaultFileName(MOCK_VIDEO.title, selectedFormat.extension)
    : "";

  return (
    <main className="mx-auto flex w-full min-w-0 flex-col items-center gap-8 px-4 py-8 sm:px-6 lg:px-10">
      <div className="flex w-full min-w-0 max-w-5xl flex-col items-center gap-8">
        <Stepper currentStep={activeStep} />

        <div className="flex w-full min-w-0 justify-center">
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
                setCustomFileName("");
                setActiveStep(3);
              }}
            />
          )}

          {activeStep === 3 && selectedFormat && (
            <FolderSelector
              selectedDirectoryName={selectedDirectoryName}
              onDirectoryChange={setSelectedDirectoryName}
              defaultFileName={defaultFileName}
              fileName={customFileName || defaultFileName}
              onFileNameChange={setCustomFileName}
              onContinue={() => setActiveStep(4)}
            />
          )}

          {activeStep === 4 && selectedFormat && (
            <DownloadScreen
              videoInfo={MOCK_VIDEO}
              selectedFormat={selectedFormat}
              destinationName={selectedDirectoryName ?? "Téléchargements (par défaut)"}
              isCustomDestination={selectedDirectoryName !== null}
              fileName={customFileName.trim() || defaultFileName}
            />
          )}
        </div>

        <div className="flex w-full justify-center">
          <button
            type="button"
            className="btn btn-primary h-10 w-10 rounded-full"
            disabled={activeStep === 1}
            onClick={() => setActiveStep((step) => (step - 1) as StepNumber)}
            aria-label="Revenir à l'étape précédente"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
        </div>
      </div>
    </main>
  );
}

export default Downloader;
