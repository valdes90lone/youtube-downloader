import { useMemo, useState } from "react";
import DownloadSummary from "./DownloadSummary";
import type { MediaFormat, VideoInfo } from "../types/download";
import { faDownload, faCircleInfo, faCircleCheck, faRotateRight, faGaugeHigh, faClock, faHardDrive, faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as api from "../services/api";

type Props = {
  videoInfo: VideoInfo;
  selectedFormat: MediaFormat;
  destinationName: string;
  isCustomDestination: boolean;
  fileName: string;
  url: string;
  onDownloadStarted: (downloadId: string) => void;
};

function getEstimatedBytes(value: string) {
  const match = value.match(/[\d.,]+/);
  if (!match) return null;
  const number = Number(match[0].replace(",", "."));
  return value.toUpperCase().includes("GB") ? number * 1024 ** 3 : number * 1024 ** 2;
}

export default function DownloadScreen({ videoInfo, selectedFormat, destinationName, isCustomDestination, fileName, url, onDownloadStarted }: Props) {
  const [summary, setSummary] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const estimated = useMemo(() => getEstimatedBytes(selectedFormat.fileSize), [selectedFormat.fileSize]);

  async function start() {
    setStarting(true);
    setError(null);
    try {
      const { downloadId } = await api.startDownload({
        url,
        formatId: selectedFormat.id,
        kind: selectedFormat.kind,
        extension: selectedFormat.extension,
        fileName,
      });
      onDownloadStarted(downloadId);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossible de démarrer le téléchargement.");
    } finally {
      setStarting(false);
    }
  }

  return (
    <section className="mx-auto w-full min-w-0 max-w-5xl">
      <header className="flex items-center justify-center gap-3 text-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl text-primary-content"><FontAwesomeIcon icon={faDownload}/></span>
        <div><h2 className="text-xl font-bold sm:text-2xl">Prêt pour le téléchargement</h2><p className="text-sm text-base-content/60">Le suivi détaillé est disponible dans « Téléchargements en cours ».</p></div>
      </header>
      <div className="mt-5 flex justify-end">
        <button type="button" className="btn btn-sm btn-outline gap-2" onClick={() => setSummary((value) => !value)} aria-expanded={summary}>
          <FontAwesomeIcon icon={summary ? faEyeSlash : faEye}/>{summary ? "Masquer le récapitulatif" : "Afficher le récapitulatif"}
        </button>
      </div>
      {summary && <div className="mt-3"><DownloadSummary videoInfo={videoInfo} selectedFormat={selectedFormat} destinationName={destinationName} isCustomDestination={isCustomDestination} fileName={fileName}/></div>}
      <section className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-6">
        <h3 className="font-semibold">Récapitulatif du fichier</h3>
        <p className="mt-2 break-all text-sm">{fileName}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-base-200 p-3"><p className="text-xs text-base-content/60">Format sélectionné</p><p className="mt-1 font-semibold">{selectedFormat.kind === "video" ? selectedFormat.quality : selectedFormat.bitrate} · {selectedFormat.extension.toUpperCase()}</p></div>
          <div className="rounded-xl bg-base-200 p-3"><p className="text-xs text-base-content/60">Taille estimée</p><p className="mt-1 font-semibold">{estimated != null ? api.formatBytes(estimated) : selectedFormat.fileSize}</p></div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-base-content/60"><FontAwesomeIcon icon={faCircleInfo} className="mt-0.5"/>La progression réelle, la vitesse et le temps restant seront affichés sur la page de suivi.</p>
        {error && <p role="alert" className="mt-4 text-sm text-error">{error}</p>}
        <div className="mt-5 flex justify-center">
          <button type="button" className="btn btn-primary" onClick={start} disabled={starting}>
            <FontAwesomeIcon icon={starting ? faGaugeHigh : faDownload}/>{starting ? "Démarrage…" : "Démarrer le téléchargement"}
          </button>
        </div>
      </section>
    </section>
  );
}
