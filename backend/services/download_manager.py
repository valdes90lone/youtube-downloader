import logging,queue,threading,uuid
from dataclasses import dataclass,field
from config import Config
logger=logging.getLogger("video_downloader")
@dataclass
class Job:
 id:str;status:str="queued";progress:float=0;message:str|None=None;filepath:str|None=None
 details:dict=field(default_factory=dict);subscribers:list=field(default_factory=list);lock:threading.Lock=field(default_factory=threading.Lock)
class DownloadManager:
 def __init__(self,max_jobs=2):self.jobs={};self.lock=threading.Lock();self.semaphore=threading.BoundedSemaphore(max_jobs)
 def create(self,details=None):
  job=Job(str(uuid.uuid4()),details=details or {})
  with self.lock:self.jobs[job.id]=job
  return job
 def get(self,jid):
  with self.lock:return self.jobs.get(jid)
 def _event(self,j):
  e={"downloadId":j.id,"status":j.status,"progress":j.progress,"message":j.message,**j.details}
  if j.filepath:e["fileUrl"]=f"/api/download/{j.id}/file"
  return e
 def publish(self,jid,status=None,progress=None,message=None,filepath=None,**details):
  j=self.get(jid)
  if not j:return
  with j.lock:
   if status is not None:j.status=status
   if progress is not None:j.progress=max(0,min(100,float(progress)))
   if message is not None:j.message=message
   if filepath is not None:j.filepath=filepath
   j.details.update({k:v for k,v in details.items() if v is not None})
   event=self._event(j)
   for q in list(j.subscribers):q.put(event)
 def subscribe(self,jid):
  j=self.get(jid)
  if not j:return None
  q=queue.Queue()
  with j.lock:j.subscribers.append(q);q.put(self._event(j))
  return q
 def unsubscribe(self,jid,q):
  j=self.get(jid)
  if j:
   with j.lock:
    if q in j.subscribers:j.subscribers.remove(q)
 def start(self,jid,target,*args):threading.Thread(target=self._run,args=(jid,target,args),daemon=True).start()
 def _run(self,jid,target,args):
  acquired=self.semaphore.acquire(blocking=False)
  if not acquired:self.publish(jid,status="error",message="Limite de téléchargements simultanés atteinte. Réessaie après la fin d'un téléchargement.");return
  try:
   self.publish(jid,status="downloading",progress=0,message="Démarrage…");target(*args)
  except Exception as exc:
   logger.exception("Échec job %s",jid);d=str(exc).lower()
   if "dpapi" in d or "failed to decrypt" in d:m="Échec DPAPI. Exporte les cookies YouTube en cookies.txt et configure YTDLP_COOKIES_FILE."
   elif "sign in to confirm" in d or "not a bot" in d:m="YouTube exige une session connectée. Configure un export cookies.txt valide."
   elif "ffmpeg" in d:m="FFmpeg est requis pour fusionner les flux. Installe-le et configure FFMPEG_LOCATION."
   else:m=str(exc)[:500] or "Le téléchargement a échoué."
   self.publish(jid,status="error",message=m)
  finally:self.semaphore.release()
manager=DownloadManager(Config.MAX_CONCURRENT_DOWNLOADS)
