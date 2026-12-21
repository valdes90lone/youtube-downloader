import { useState } from "react";
import type { FormEventHandler } from "react";
import Stepper from "../components/Stepper";
import DownloadForm from "../components/DownloadForm";
import VideoPreview from "../components/VideoPreview";
import FolderSelector from "../components/FolderSelector";
import DownloadScreen from "../components/DownloadScreen";
import PlaylistDownloader from "../components/PlaylistDownloader";
import type { MediaFormat, StepNumber, VideoInfo } from "../types/download";
import * as api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faList, faVideo } from "@fortawesome/free-solid-svg-icons";

type DownloadMode = "video" | "playlist";

function createDefaultFileName(title: string, extension: string) {
  const safe = title
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${safe || "video"}.${extension}`;
}

export default function Downloader() {
  const [mode, setMode] = useState<DownloadMode>("video");
  const [activeStep, setActiveStep] = useState<StepNumber>(1);
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<MediaFormat | null>(null);
  const [selectedDirectoryName, setSelectedDirectoryName] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState("");

  const handleAnalyze: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!url.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const info = await api.analyzeUrl(url.trim());
      setVideoInfo(info);
      const defaultVideo = info.videoFormats.find((format) => format.quality === "720p") ?? info.videoFormats[0];
      setSelectedFormat(defaultVideo ?? null);
      setActiveStep(2);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossible d'analyser cette URL.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const defaultFileName =
    selectedFormat && videoInfo
      ? createDefaultFileName(videoInfo.title, selectedFormat.extension)
      : "";

  function changeMode(nextMode: DownloadMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setActiveStep(1);
    setUrl("");
    setError(null);
    setVideoInfo(null);
    setSelectedFormat(null);
  }

  return (
    <main className="mx-auto flex w-full min-w-0 flex-col items-center gap-7 px-4 py-8 sm:px-6 lg:px-10">
      <div className="flex w-full max-w-5xl flex-col gap-6">
        <div className="mx-auto flex w-full max-w-md rounded-2xl border border-base-300 bg-base-200 p-1.5">
          <button
            type="button"
            onClick={() => changeMode("video")}
            aria-pressed={mode === "video"}
            className={`btn flex-1 border-0 ${mode === "video" ? "btn-primary" : "btn-ghost"}`}
          >
            <FontAwesomeIcon icon={faVideo} />
            Vidéo
          </button>
          <button
            type="button"
            onClick={() => changeMode("playlist")}
            aria-pressed={mode === "playlist"}
            className={`btn flex-1 border-0 ${mode === "playlist" ? "btn-primary" : "btn-ghost"}`}
          >
            <FontAwesomeIcon icon={faList} />
            Playlist
          </button>
        </div>

        {mode === "playlist" ? (
          <PlaylistDownloader />
        ) : (
          <>
            <Stepper currentStep={activeStep} />
            <div className="flex w-full min-w-0 justify-center">
              {activeStep === 1 && (
                <DownloadForm
                  url={url}
                  onUrlChange={(value) => { setUrl(value); setError(null); }}
                  onSubmit={handleAnalyze}
                  isAnalyzing={isAnalyzing}
                  error={error}
                />
              )}
              {activeStep === 2 && videoInfo && (
                <VideoPreview
                  videoInfo={videoInfo}
                  selectedFormat={selectedFormat}
                  onFormatChange={setSelectedFormat}
                  onContinue={() => {
                    if (!selectedFormat) return;
                    setCustomFileName(defaultFileName);
                    setActiveStep(3);
                  }}
                />
              )}
              {activeStep === 3 && selectedFormat && (
                <FolderSelector
                  selectedDirectoryName={selectedDirectoryName}
                  onDirectoryChange={setSelectedDirectoryName}
                  defaultFileName={defaultFileName}
                  fileName={customFileName}
                  onFileNameChange={setCustomFileName}
                  onContinue={() => setActiveStep(4)}
                />
              )}
              {activeStep === 4 && videoInfo && selectedFormat && (
                <DownloadScreen
                  videoInfo={videoInfo}
                  selectedFormat={selectedFormat}
                  destinationName={selectedDirectoryName ?? "Dossier de téléchargements du serveur"}
                  isCustomDestination={selectedDirectoryName !== null}
                  fileName={customFileName}
                  url={url}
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
          </>
        )}
      </div>
    </main>
  );
}
