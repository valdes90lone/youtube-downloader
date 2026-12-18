import { useState } from "react";
import type { ComponentProps } from "react";

import Stepper from "../components/Stepper";
import DownloadForm from "../components/DownloadForm";
import VideoPreview from "../components/VideoPreview";

import type { MediaFormat, StepId } from "../types/download";
import { MOCK_VIDEO } from "../data/downloadMock";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolderClosed } from "@fortawesome/free-solid-svg-icons";

type FormSubmitHandler = NonNullable<
  ComponentProps<"form">["onSubmit"]
>;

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

  const handleAnalyze: FormSubmitHandler = async (event) => {
    event.preventDefault();

    if (!url.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    setSelectedFormat(null);

    try {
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

      if (!isYouTubeUrl) {
        setError("Impossible d'analyser cette URL. Vérifie le lien et réessaie.");
        return;
      }

      setActiveStep("formats");
    } catch {
      setError("Une erreur inattendue est survenue pendant l'analyse.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col items-center gap-8 px-3 py-8 sm:px-6 lg:px-8">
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
        <div className="flex flex-col items-center gap-3">
          <FontAwesomeIcon
            icon={faFolderClosed}
            className="text-8xl text-primary"
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setActiveStep("download")}
          >
            Continuer
          </button>
        </div>
      )}
    </main>
  );
}

export default Downloader;
