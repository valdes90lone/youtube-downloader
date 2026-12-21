import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCircleCheck,
  faDownload,
  faList,
  faRotateRight,
  faSpinner,
  faVideo,
} from "@fortawesome/free-solid-svg-icons";
import * as api from "../services/api";
import type {
  PlaylistInfo,
  PlaylistResolution,
  PlaylistScope,
} from "../types/download";
import type { DownloadEvent } from "../services/api";

type DownloadStatus = "queued" | "downloading" | "processing" | "completed" | "error";

function formatDuration(seconds?: number | null) {
  if (seconds == null) return "Durée inconnue";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`
    : `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export default function PlaylistDownloader() {
  const [url, setUrl] = useState("");
  const [playlist, setPlaylist] = useState<PlaylistInfo | null>(null);
  const [scope, setScope] = useState<PlaylistScope>("all");
  const [resolution, setResolution] = useState<PlaylistResolution>(720);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<DownloadStatus | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => () => { unsubscribeRef.current?.(); }, []);

  async function handleAnalyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!url.trim()) return;
    unsubscribeRef.current?.();
    setIsAnalyzing(true);
    setError(null);
    setPlaylist(null);
    setStatus(null);
    setProgress(0);
    try {
      const result = await api.analyzePlaylist(url.trim());
      setPlaylist(result);
      setScope("all");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossible d'analyser cette playlist.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  const selectedCount = !playlist
    ? 0
    : scope === "all"
      ? playlist.videoCount
      : Math.min(3, playlist.videoCount);

  async function handleStart() {
    if (!playlist || isStarting || status === "queued" || status === "downloading" || status === "processing") return;
    unsubscribeRef.current?.();
    setIsStarting(true);
    setStatus("queued");
    setProgress(0);
    setProgressMessage("Préparation du téléchargement…");
    setError(null);
    try {
      const result = await api.startPlaylistDownload({ url: url.trim(), scope, resolution, totalVideos: playlist.videoCount });
      unsubscribeRef.current = api.subscribeToProgress(
        result.downloadId,
        (event: DownloadEvent) => {
          if (event.progress != null) setProgress(event.progress);
          if (event.message) setProgressMessage(event.message);
          if (event.status === "done") {
            setProgress(100);
            setStatus("completed");
            unsubscribeRef.current?.();
            unsubscribeRef.current = null;
          } else if (event.status === "error") {
            setStatus("error");
            setError(event.message || "Le téléchargement de la playlist a échoué.");
            unsubscribeRef.current?.();
            unsubscribeRef.current = null;
          } else if (event.status === "processing") {
            setStatus("processing");
          } else if (event.status === "downloading") {
            setStatus("downloading");
          }
        },
        (message) => {
          setStatus("error");
          setError(message);
        },
      );
    } catch (reason) {
      setStatus("error");
      setError(reason instanceof Error ? reason.message : "Impossible de démarrer le téléchargement.");
    } finally {
      setIsStarting(false);
    }
  }

  const isActive = status === "queued" || status === "downloading" || status === "processing";

  return (
    <section className="mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-5">
      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl text-primary-content">
          <FontAwesomeIcon icon={faList} />
        </span>
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Télécharger une playlist</h1>
          <p className="text-sm text-base-content/60">Analyse, sélectionne les vidéos et télécharge-les dans un dossier dédié.</p>
        </div>
      </header>

      <form onSubmit={handleAnalyze} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-base-300 bg-base-200 p-4 shadow-xl sm:p-5">
        <label htmlFor="playlist-url" className="font-semibold">URL de la playlist YouTube</label>
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
          <input
            id="playlist-url"
            type="url"
            value={url}
            onChange={(event) => { setUrl(event.target.value); setError(null); }}
            placeholder="https://www.youtube.com/playlist?list=..."
            className="input w-full min-w-0"
            required
            disabled={isAnalyzing || isActive}
          />
          <button type="submit" className="btn btn-primary shrink-0" disabled={!url.trim() || isAnalyzing || isActive}>
            {isAnalyzing ? "Analyse…" : "Analyser la playlist"}
            <FontAwesomeIcon icon={isAnalyzing ? faSpinner : faArrowRight} spin={isAnalyzing} />
          </button>
        </div>
        {error && !isActive && <p role="alert" className="alert alert-error alert-soft text-sm">{error}</p>}
      </form>

      {playlist && (
        <div className="flex min-w-0 flex-col gap-5 rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-5">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row">
            {playlist.thumbnailUrl ? (
              <img src={playlist.thumbnailUrl} alt="" className="aspect-video w-full rounded-xl object-cover sm:w-56" />
            ) : (
              <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-base-300 text-3xl sm:w-56">
                <FontAwesomeIcon icon={faList} />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
              <span className="badge badge-primary badge-outline w-fit">Playlist YouTube</span>
              <h2 className="break-words text-lg font-bold sm:text-xl">{playlist.title}</h2>
              <p className="text-sm text-base-content/70">{playlist.author}</p>
              <p className="text-sm font-medium">{playlist.videoCount} vidéo{playlist.videoCount > 1 ? "s" : ""} détectée{playlist.videoCount > 1 ? "s" : ""}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-semibold">Que souhaites-tu télécharger ?</legend>
              {([
                ["all", "Toute la playlist", `${playlist.videoCount} vidéo${playlist.videoCount > 1 ? "s" : ""}`],
                ["first3", "Les 3 premières", `${Math.min(3, playlist.videoCount)} vidéo${Math.min(3, playlist.videoCount) > 1 ? "s" : ""}`],
                ["last3", "Les 3 dernières", `${Math.min(3, playlist.videoCount)} vidéo${Math.min(3, playlist.videoCount) > 1 ? "s" : ""}`],
              ] as const).map(([value, label, detail]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setScope(value)}
                  aria-pressed={scope === value}
                  disabled={isActive}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${scope === value ? "border-primary bg-primary/10" : "border-base-300 bg-base-100 hover:border-primary/50"}`}
                >
                  <span className="font-medium">{label}</span>
                  <span className="text-xs text-base-content/60">{detail}</span>
                </button>
              ))}
            </fieldset>

            <div className="flex flex-col gap-2">
              <label htmlFor="playlist-resolution" className="font-semibold">Qualité vidéo</label>
              <select
                id="playlist-resolution"
                className="select w-full bg-base-100"
                value={resolution}
                onChange={(event) => setResolution(event.target.value === "best" ? "best" : Number(event.target.value) as PlaylistResolution)}
                disabled={isActive}
              >
                <option value="360">360p</option>
                <option value="480">480p</option>
                <option value="720">720p HD (recommandé)</option>
                <option value="1080">1080p Full HD</option>
                <option value="best">Meilleure qualité disponible</option>
              </select>
              <div className="rounded-xl bg-base-100 p-3 text-sm text-base-content/70">
                <p className="font-medium text-base-content">Destination automatique</p>
                <p className="mt-1">Téléchargements / {playlist.title} /</p>
                <p className="mt-1 text-xs">Chaque fichier sera numéroté selon son ordre dans la playlist.</p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100">
            <div className="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3">
              <h3 className="font-semibold">Contenu de la playlist</h3>
              <span className="text-xs text-base-content/60">{playlist.videoCount} éléments</span>
            </div>
            <ol className="max-h-80 divide-y divide-base-300 overflow-y-auto">
              {playlist.videos.map((video, position) => {
                const isIncluded = scope === "all"
                  || (scope === "first3" && position < 3)
                  || (scope === "last3" && position >= Math.max(0, playlist.videos.length - 3));
                return (
                <li key={video.id} className={`flex min-w-0 items-center gap-3 px-3 py-3 sm:px-4 ${isIncluded ? "" : "opacity-40"}`}>
                  <span className="w-7 shrink-0 text-right text-xs tabular-nums text-base-content/50">{video.index}.</span>
                  {video.thumbnailUrl ? (
                    <img src={video.thumbnailUrl} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-md object-cover" />
                  ) : (
                    <span className="flex h-12 w-20 shrink-0 items-center justify-center rounded-md bg-base-300"><FontAwesomeIcon icon={faVideo} /></span>
                  )}
                  <span className="min-w-0 flex-1 text-sm font-medium">{video.title}</span>
                  <span className="shrink-0 text-xs text-base-content/50">{formatDuration(video.duration)}</span>
                  <span className={`badge badge-sm ${isIncluded ? "badge-success badge-outline" : "badge-ghost"}`}>{isIncluded ? "Incluse" : "Ignorée"}</span>
                </li>
                );
              })}
            </ol>
          </div>

          <div className="flex flex-col gap-3 border-t border-base-300 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-base-content/70">
              <strong className="text-base-content">{selectedCount} vidéo{selectedCount > 1 ? "s" : ""}</strong> seront téléchargées.
            </p>
            <button type="button" onClick={handleStart} disabled={isActive || isStarting || status === "completed"} className="btn btn-primary">
              <FontAwesomeIcon icon={status === "completed" ? faCircleCheck : status === "error" ? faRotateRight : faDownload} />
              {status === "completed" ? "Playlist téléchargée" : status === "error" ? "Réessayer" : isActive || isStarting ? "Téléchargement en cours…" : "Télécharger la sélection"}
            </button>
          </div>

          {status && (
            <section className="rounded-xl border border-base-300 bg-base-100 p-4" aria-live="polite">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">Progression de la playlist</h3>
                <span className="text-sm font-semibold tabular-nums">{Math.round(progress)}%</span>
              </div>
              <progress className={`progress w-full ${status === "error" ? "progress-error" : status === "completed" ? "progress-success" : "progress-primary"}`} value={progress} max="100" />
              <p className="mt-2 text-sm text-base-content/70">{progressMessage}</p>
              {status === "completed" && <p className="mt-2 text-sm text-success">Les fichiers sont enregistrés dans le dossier de téléchargements du backend, dans un sous-dossier au nom de la playlist.</p>}
              {status === "error" && error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
            </section>
          )}
        </div>
      )}
    </section>
  );
}
