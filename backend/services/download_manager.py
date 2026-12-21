import queue, threading, uuid
from dataclasses import dataclass, field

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
        if not job: return
        with job.lock:
            job.status = status
            if progress is not None: job.progress = progress
            if message is not None: job.message = message
            if filepath is not None: job.filepath = filepath
            event = {"downloadId": job.id, "status": job.status, "progress": job.progress, "message": job.message}
            if job.filepath: event["fileUrl"] = f"/api/download/{job.id}/file"
            for subscriber in list(job.subscribers): subscriber.put(event)

    def subscribe(self, job_id):
        job = self.get(job_id)
        if not job: return None
        channel = queue.Queue()
        with job.lock:
            job.subscribers.append(channel)
            channel.put({"downloadId": job.id, "status": job.status, "progress": job.progress, "message": job.message, **({"fileUrl": f"/api/download/{job.id}/file"} if job.filepath else {})})
        return channel

    def unsubscribe(self, job_id, channel):
        job = self.get(job_id)
        if job:
            with job.lock:
                if channel in job.subscribers: job.subscribers.remove(channel)

    def start(self, job_id, target, *args):
        threading.Thread(target=self._run, args=(job_id, target, args), daemon=True).start()

    def _run(self, job_id, target, args):
        if not self.semaphore.acquire(blocking=False):
            self.publish(job_id, "error", message="Le nombre maximal de téléchargements simultanés est atteint.")
            return
        try:
            self.publish(job_id, "downloading", progress=0)
            target(*args)
        except Exception:
            self.publish(job_id, "error", message="Le téléchargement a échoué. Vérifie les dépendances et réessaie.")
        finally:
            self.semaphore.release()

manager = DownloadManager()
