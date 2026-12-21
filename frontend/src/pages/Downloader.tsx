import { useState } from "react";
import type { FormEventHandler } from "react";
import Stepper from "../components/Stepper";
import DownloadForm from "../components/DownloadForm";
import VideoPreview from "../components/VideoPreview";
import FolderSelector from "../components/FolderSelector";
import DownloadScreen from "../components/DownloadScreen";
import type { AppSettings, MediaFormat, StepNumber, VideoInfo } from "../types/download";
import * as api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faVideo, faList } from "@fortawesome/free-solid-svg-icons";
import PlaylistDownloader from "../components/PlaylistDownloader";

type Props = {
  settings: AppSettings;
  onDownloadStarted: (downloadId: string, title: string, mediaType: "video" | "playlist") => void;
};

function createDefaultFileName(title: string, extension: string) {
  const safe = title.replace(/[<>:"/\\|?*\x00-\x1F]/g, "").trim().replace(/[. ]+$/, "");
  return `${safe || "video"}.${extension}`;
}

export default function Downloader({ settings, onDownloadStarted }: Props) {
  const [mode, setMode] = useState<"video" | "playlist">("video");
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
      const preferred = settings.preferredMediaType === "audio"
        ? info.audioFormats[0]
        : info.videoFormats.find((format) => format.quality === settings.defaultQuality) ?? info.videoFormats[0];
      const nextFormat = preferred ?? info.videoFormats[0] ?? info.audioFormats[0] ?? null;
      setSelectedFormat(nextFormat);
      if (settings.skipFormatStep && nextFormat) {
        setCustomFileName(createDefaultFileName(info.title, nextFormat.extension));
        setActiveStep(3);
      } else {
        setActiveStep(2);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossible d'analyser cette URL.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const defaultFileName = selectedFormat && videoInfo
    ? createDefaultFileName(videoInfo.title, selectedFormat.extension)
    : "";

  return (
    <main className="mx-auto flex w-full min-w-0 flex-col items-center gap-8 px-4 py-8 sm:px-6 lg:px-10">
      <div className="flex w-full max-w-5xl flex-wrap justify-center gap-2">
        <button type="button" className={mode === "video" ? "btn btn-primary" : "btn btn-outline"} onClick={() => setMode("video")}><FontAwesomeIcon icon={faVideo}/> Vidéo individuelle</button>
        <button type="button" className={mode === "playlist" ? "btn btn-primary" : "btn btn-outline"} onClick={() => setMode("playlist")}><FontAwesomeIcon icon={faList}/> Playlist complète</button>
      </div>
      {mode === "playlist" ? (
        <PlaylistDownloader settings={settings} onDownloadStarted={onDownloadStarted} />
      ) : (
        <div className="flex w-full min-w-0 max-w-5xl flex-col items-center gap-8">
          <Stepper currentStep={activeStep} />
          <div className="flex w-full min-w-0 justify-center">
            {activeStep === 1 && <DownloadForm url={url} onUrlChange={(value) => { setUrl(value); setError(null); }} onSubmit={handleAnalyze} isAnalyzing={isAnalyzing} error={error} />}
            {activeStep === 2 && videoInfo && (
              <VideoPreview videoInfo={videoInfo} selectedFormat={selectedFormat} onFormatChange={setSelectedFormat} onContinue={() => {
                if (!selectedFormat) return;
                setCustomFileName(defaultFileName);
                setActiveStep(3);
              }} />
            )}
            {activeStep === 3 && selectedFormat && (
              <FolderSelector selectedDirectoryName={selectedDirectoryName} onDirectoryChange={setSelectedDirectoryName} defaultFileName={defaultFileName} fileName={customFileName} onFileNameChange={setCustomFileName} onContinue={() => setActiveStep(4)} />
            )}
            {activeStep === 4 && videoInfo && selectedFormat && (
              <DownloadScreen
                videoInfo={videoInfo}
                selectedFormat={selectedFormat}
                destinationName={selectedDirectoryName ?? "Dossier de téléchargements du serveur"}
                isCustomDestination={selectedDirectoryName !== null}
                fileName={customFileName}
                url={url}
                onDownloadStarted={(downloadId) => onDownloadStarted(downloadId, videoInfo.title, "video")}
              />
            )}
          </div>
          <div className="flex w-full justify-center">
            <button type="button" className="btn btn-primary h-10 w-10 rounded-full" disabled={activeStep === 1} onClick={() => setActiveStep((step) => (step - 1) as StepNumber)} aria-label="Revenir à l'étape précédente">
              <FontAwesomeIcon icon={faArrowLeft} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
