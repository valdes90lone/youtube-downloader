import { useState } from "react";
import type { SubmitEvent } from "react";

import Stepper from "../components/Stepper";
import DownloadForm from "../components/DownloadForm";

import { type MediaFormat, type StepId } from "../types/download";
import VideoPreview from "../components/VideoPreview";
import { MOCK_VIDEO } from "../data/downloadMock";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolderClosed } from "@fortawesome/free-solid-svg-icons";

function Downloader() {
  const [activeStep, setActiveStep] = useState<StepId>("url");
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<MediaFormat | null>(
    null,
  );

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setError(null);
  };

  const handleAnalyze = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!url.trim()) return;

    setIsAnalyzing(true);
    setError(null);

    // Simulation d'une analyse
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
    <main className="flex w-full flex-col items-center gap-8 pt-16">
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
        <div className="flex flex-col gap-3">
          <FontAwesomeIcon
            icon={faFolderClosed}
            className="text-8xl text-primary"
          />
          <button
            className="btn btn-primary"
            onClick={() => setActiveStep("download")}
          >
            Continuer
          </button>
        </div>
      )}
      {}
    </main>
  );
}

export default Downloader;
