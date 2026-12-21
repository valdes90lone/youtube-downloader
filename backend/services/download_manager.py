import logging
import queue
import threading
import uuid
from dataclasses import dataclass, field

logger = logging.getLogger("video_downloader")


@dataclass
class Job:
    id: str
    status: str = "queued"
    progress: float = 0
    message: str | None = None
    filepath: str | None = None
    subscribers: list = field(default_factory=list)
    lock: threading.Lock = field(default_factory=threading.Lock)


class DownloadManager:
    def __init__(self, max_jobs=2):
        self.jobs = {}
        self.lock = threading.Lock()
        self.semaphore = threading.BoundedSemaphore(max_jobs)

    def create(self):
        job = Job(str(uuid.uuid4()))
        with self.lock:
            self.jobs[job.id] = job
        return job

    def get(self, job_id):
        with self.lock:
            return self.jobs.get(job_id)

    def publish(self, job_id, status, progress=None, message=None, filepath=None):
        job = self.get(job_id)
        if not job:
            return
        with job.lock:
            job.status = status
            if progress is not None:
                job.progress = progress
            if message is not None:
                job.message = message
            if filepath is not None:
                job.filepath = filepath
            event = {
                "downloadId": job.id,
                "status": job.status,
                "progress": job.progress,
                "message": job.message,
            }
            if job.filepath:
                event["fileUrl"] = f"/api/download/{job.id}/file"
            for subscriber in list(job.subscribers):
                subscriber.put(event)

    def subscribe(self, job_id):
        job = self.get(job_id)
        if not job:
            return None
        channel = queue.Queue()
        with job.lock:
            job.subscribers.append(channel)
            channel.put({
                "downloadId": job.id,
                "status": job.status,
                "progress": job.progress,
                "message": job.message,
                **({"fileUrl": f"/api/download/{job.id}/file"} if job.filepath else {}),
            })
        return channel

    def unsubscribe(self, job_id, channel):
        job = self.get(job_id)
        if job:
            with job.lock:
                if channel in job.subscribers:
                    job.subscribers.remove(channel)

    def start(self, job_id, target, *args):
        threading.Thread(target=self._run, args=(job_id, target, args), daemon=True).start()

    def _run(self, job_id, target, args):
        if not self.semaphore.acquire(blocking=False):
            self.publish(job_id, "error", message="Le nombre maximal de téléchargements simultanés est atteint.")
            return
        try:
            self.publish(job_id, "downloading", progress=0)
            target(*args)
        except Exception as exc:
            logger.exception("Échec du téléchargement %s", job_id)
            detail = str(exc).lower()
            if "sign in to confirm" in detail or "not a bot" in detail:
                message = (
                    "YouTube bloque cette requête. Connecte-toi dans le navigateur configuré "
                    "dans YTDLP_COOKIES_FROM_BROWSER, ferme complètement ce navigateur puis relance le backend."
                )
            elif "ffmpeg" in detail:
                message = "FFmpeg est nécessaire pour fusionner la vidéo et l'audio ou convertir le format. Installe FFmpeg puis redémarre le backend."
            else:
                message = "Le téléchargement a échoué. Consulte le terminal du backend pour le détail de l'erreur."
            self.publish(job_id, "error", message=message)
        finally:
            self.semaphore.release()


manager = DownloadManager()
