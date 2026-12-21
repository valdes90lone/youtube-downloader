import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faList, faMagnifyingGlass, faDownload, faCircleCheck, faVideo, faClock, faFileZipper } from "@fortawesome/free-solid-svg-icons";
import * as api from "../services/api";
import type { AppSettings } from "../types/download";
import type { PlaylistInfo } from "../services/api";

type Props = {
  settings: AppSettings;
  onDownloadStarted: (downloadId: string, title: string, mediaType: "playlist") => void;
};

type State = "idle" | "analyzing" | "ready" | "starting" | "error";

export default function PlaylistDownloader({ settings, onDownloadStarted }: Props) {
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState<PlaylistInfo | null>(null);
  const [quality, setQuality] = useState(settings.defaultQuality.replace("p", ""));
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function analyze() {
    setState("analyzing");
    setError("");
    setInfo(null);
    try {
      const result = await api.analyzePlaylist(url.trim());
      setInfo(result);
      setState("ready");
    } catch (reason) {
      setState("error");
      setError(reason instanceof Error ? reason.message : "Analyse impossible.");
    }
  }

  async function start() {
    if (!info) return;
    setState("starting");
    setError("");
    try {
      const { downloadId } = await api.startPlaylistDownload({ url: url.trim(), quality, title: info.title, videoCount: info.videoCount });
      onDownloadStarted(downloadId, info.title, "playlist");
    } catch (reason) {
      setState("error");
      setError(reason instanceof Error ? reason.message : "Démarrage impossible.");
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-6">
      <header className="mb-5 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-xl text-primary-content"><FontAwesomeIcon icon={faList}/></span>
        <div><h2 className="text-xl font-bold sm:text-2xl">Télécharger une playlist complète</h2><p className="text-sm text-base-content/60">Analyse toutes les vidéos puis récupère-les dans une archive ZIP.</p></div>
      </header>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input className="input input-bordered min-w-0 flex-1" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Colle l'URL de la playlist YouTube" disabled={state === "starting"}/>
        <button className="btn btn-primary" onClick={analyze} disabled={!url.trim() || state === "analyzing" || state === "starting"}><FontAwesomeIcon icon={faMagnifyingGlass}/>{state === "analyzing" ? "Analyse…" : "Analyser la playlist"}</button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-error/10 p-3 text-sm text-error">{error}</p>}
      {info && (
        <>
          <div className="mt-5 rounded-xl border border-base-300 bg-base-100 p-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              {info.thumbnailUrl && <img src={info.thumbnailUrl} alt="" className="h-28 w-full rounded-lg object-cover sm:w-44"/>}
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold">{info.title}</h3><p className="text-sm text-base-content/60">{info.uploader}</p>
                <p className="mt-2 flex items-center gap-2 text-sm"><FontAwesomeIcon icon={faVideo}/>{info.videoCount} vidéos détectées</p>
                {info.truncated && <p className="mt-2 text-xs text-warning">Limite d'analyse atteinte ({info.videoCount}). Augmente PLAYLIST_MAX_ENTRIES dans backend/.env pour les très grandes playlists.</p>}
              </div>
            </div>
            <label className="mt-4 block text-sm font-semibold" htmlFor="playlist-quality">Qualité vidéo maximale</label>
            <select id="playlist-quality" className="select select-bordered mt-2 w-full sm:max-w-xs" value={quality} onChange={(e) => setQuality(e.target.value)} disabled={state === "starting"}>
              <option value="360">360p</option><option value="480">480p</option><option value="720">720p HD</option><option value="1080">1080p Full HD</option><option value="best">Meilleure qualité disponible</option>
            </select>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-base-content/60">Les vidéos seront regroupées dans une archive ZIP. Le suivi reste actif en changeant de page.</p>
              <button className="btn btn-primary" onClick={start} disabled={state === "starting"}><FontAwesomeIcon icon={faDownload}/>{state === "starting" ? "Démarrage…" : "Télécharger toute la playlist"}</button>
            </div>
          </div>
          <div className="mt-4 max-h-72 overflow-auto rounded-xl border border-base-300 bg-base-100">
            {info.entries.map((entry, index) => (
              <div key={entry.id || index} className="flex items-center gap-3 border-b border-base-200 p-3 last:border-0">
                <span className="w-7 shrink-0 text-xs text-base-content/50">{index + 1}.</span>
                {entry.thumbnailUrl && <img src={entry.thumbnailUrl} alt="" className="h-10 w-16 rounded object-cover"/>}
                <span className="min-w-0 flex-1 truncate text-sm">{entry.title}</span>
                <span className="shrink-0 text-xs text-base-content/50"><FontAwesomeIcon icon={faClock}/> {entry.duration != null ? `${Math.floor(entry.duration / 60)}:${String(Math.floor(entry.duration % 60)).padStart(2, "0")}` : "—"}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="mt-4 flex items-center gap-2 text-xs text-base-content/50"><FontAwesomeIcon icon={faCircleCheck}/>Une fois démarré, le téléchargement apparaît dans « Téléchargements en cours ».</p>
    </section>
  );
}
