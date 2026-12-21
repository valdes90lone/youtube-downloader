import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faClock, faCircleCheck, faCircleXmark, faGaugeHigh, faHardDrive } from "@fortawesome/free-solid-svg-icons";
import type { DownloadTask } from "../types/download";
import * as api from "../services/api";

type Props = { tasks: DownloadTask[]; mode: "active" | "history" };

export default function Downloads({ tasks, mode }: Props) {
  const visible = tasks.filter((task) => mode === "active"
    ? task.status === "queued" || task.status === "downloading" || task.status === "processing"
    : task.status === "completed" || task.status === "error");

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{mode === "active" ? "Suivi en direct" : "Activité"}</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{mode === "active" ? "Téléchargements en cours" : "Historique des téléchargements"}</h1>
        <p className="mt-2 text-sm text-base-content/60">{mode === "active" ? "Les progressions sont synchronisées avec le backend, même lorsque tu changes de page." : "Retrouve ici les téléchargements terminés ou échoués pendant cette session."}</p>
      </header>

      {visible.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-base-300 bg-base-100 px-5 py-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-base-200 text-xl text-base-content/50"><FontAwesomeIcon icon={mode === "active" ? faDownload : faClock} /></span>
          <h2 className="mt-4 font-semibold">{mode === "active" ? "Aucun téléchargement en cours" : "Aucun téléchargement dans l'historique"}</h2>
          <p className="mt-2 text-sm text-base-content/60">{mode === "active" ? "Démarre un téléchargement pour suivre sa progression ici." : "Les téléchargements terminés apparaîtront ici."}</p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {visible.map((task) => {
            const event = task.event;
            const completed = task.status === "completed";
            const failed = task.status === "error";
            return (
              <article key={task.downloadId} className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5" aria-live="polite">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge badge-outline">{task.mediaType === "playlist" ? "Playlist" : "Vidéo"}</span>
                      <span className={completed ? "badge badge-success" : failed ? "badge badge-error" : "badge badge-info"}>
                        {completed ? "Terminé" : failed ? "Échec" : task.status === "queued" ? "En attente" : task.status === "processing" ? "Finalisation" : "En cours"}
                      </span>
                    </div>
                    <h2 className="mt-3 break-words font-semibold">{task.title}</h2>
                    <p className="mt-1 text-xs text-base-content/50">{new Date(task.createdAt).toLocaleString()}</p>
                  </div>
                  <strong className="text-lg tabular-nums">{Math.round(task.progress)}%</strong>
                </div>
                <progress className={`progress mt-4 w-full ${completed ? "progress-success" : failed ? "progress-error" : "progress-primary"}`} value={task.progress} max="100" />
                <p className="mt-2 text-sm text-base-content/60">{task.error || event?.message || event?.currentTitle || (task.status === "queued" ? "En attente d'un créneau…" : "Réception de la progression…")}</p>
                <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                  <div className="flex items-center gap-2 rounded-lg bg-base-200 p-3"><FontAwesomeIcon icon={faHardDrive} className="text-base-content/50"/><span>{api.formatBytes(event?.downloadedBytes)} / {api.formatBytes(event?.totalBytes)}</span></div>
                  <div className="flex items-center gap-2 rounded-lg bg-base-200 p-3"><FontAwesomeIcon icon={faGaugeHigh} className="text-base-content/50"/><span>{api.formatSpeed(event?.speed)}</span></div>
                  <div className="flex items-center gap-2 rounded-lg bg-base-200 p-3"><FontAwesomeIcon icon={completed ? faCircleCheck : failed ? faCircleXmark : faClock} className="text-base-content/50"/><span>{completed ? "Fichier prêt" : failed ? "Téléchargement interrompu" : api.formatEta(event?.eta)}</span></div>
                </div>
                {event?.fileUrl && (
                  <a className="btn btn-sm btn-outline mt-4" href={api.getDownloadFileUrl(event.fileUrl)} download={event.filename || true}>
                    <FontAwesomeIcon icon={faDownload}/> Récupérer le fichier
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
