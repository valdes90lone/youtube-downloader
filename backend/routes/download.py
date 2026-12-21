import json, logging, queue, re, zipfile
from pathlib import Path
from flask import Blueprint, Response, current_app, jsonify, request, send_file, stream_with_context
from services.download_manager import manager
from services.ytdlp_service import build_download_options, build_playlist_options, download, analyze_playlist
from utils.errors import ConflictError, NotFoundError, ValidationError
from utils.validators import validate_filename, validate_format_id, validate_url
download_bp=Blueprint("download",__name__,url_prefix="/api")
logger=logging.getLogger("video_downloader")
def _stem(value):
 value=re.sub(r'[<>:"/\\|?*\\x00-\\x1f]+',"-",value).strip(" .-")
 return value[:120] or "media"
def _video_job(jid,url,name,fmt,kind,ext,root):
 folder=root/jid;folder.mkdir(parents=True,exist_ok=False)
 def hook(d):
  if d.get("status")=="downloading":
   total=d.get("total_bytes") or d.get("total_bytes_estimate");done=d.get("downloaded_bytes") or 0
   manager.publish(jid,status="downloading",progress=done*100/total if total else None,downloadedBytes=done,totalBytes=total,speed=d.get("speed"),eta=d.get("eta"),filename=Path(d.get("filename") or name).name)
  elif d.get("status")=="finished":manager.publish(jid,status="processing",progress=99,message="Fusion et finalisation…")
 download(url,build_download_options(folder,name,fmt,kind,ext,hook))
 found=[p for p in folder.iterdir() if p.is_file() and not p.name.endswith((".part",".ytdl"))]
 if not found:raise RuntimeError("Aucun fichier final n'a été créé.")
 final=max(found,key=lambda p:p.stat().st_mtime);size=final.stat().st_size
 manager.publish(jid,status="done",progress=100,filepath=str(final),downloadedBytes=size,totalBytes=size,filename=final.name,message="Téléchargement terminé.")
@download_bp.post("/download")
def start():
 d=request.get_json(silent=True) or {};url=validate_url(d.get("url"));fmt=validate_format_id(d.get("formatId"))
 kind,ext=d.get("kind"),d.get("extension")
 if kind not in {"video","audio"} or ext not in {"mp4","webm","mp3","m4a","wav"}:raise ValidationError("Type ou extension de format invalide.")
 name=_stem(Path(validate_filename(d.get("fileName"))).stem);job=manager.create({"mediaType":"video","filename":name})
 manager.start(job.id,_video_job,job.id,url,name,fmt,kind,ext,current_app.config["DOWNLOAD_DIR"])
 return jsonify({"downloadId":job.id,"status":"queued"}),202
@download_bp.post("/playlist/analyze")
def playlist_analyze():
 d=request.get_json(silent=True) or {}
 return jsonify(analyze_playlist(validate_url(d.get("url")),current_app.config["ANALYZE_TIMEOUT"],current_app.config["PLAYLIST_MAX_ENTRIES"]))
def _playlist_job(jid,url,quality,title,total_count,root):
 folder=root/jid;folder.mkdir(parents=True,exist_ok=False);media=folder/_stem(title);media.mkdir()
 state={"total":total_count,"current":0,"completed":0}
 def playlist_hook(d):
  state["total"]=d.get("playlist_count") or d.get("playlist_index") or state["total"]
  manager.publish(jid,status="downloading",totalVideos=state["total"])
 def hook(d):
  if d.get("status")=="downloading":
   state["current"]=d.get("playlist_index") or state["current"];total=d.get("total_bytes") or d.get("total_bytes_estimate");done=d.get("downloaded_bytes") or 0
   manager.publish(jid,status="downloading",progress=state["completed"]*100/max(state["total"],1),currentVideo=state["current"],totalVideos=state["total"],completedVideos=state["completed"],currentTitle=d.get("info_dict",{}).get("title"),downloadedBytes=done,totalBytes=total,speed=d.get("speed"),eta=d.get("eta"))
  elif d.get("status")=="finished":
   state["completed"]+=1
   manager.publish(jid,status="processing",progress=state["completed"]*100/max(state["total"],1),completedVideos=state["completed"],totalVideos=state["total"],message="Vidéo terminée, passage à la suivante…")
 download(url,build_playlist_options(media,quality,hook,None))
 videos=[p for p in media.rglob("*") if p.is_file() and not p.name.endswith((".part",".ytdl"))]
 if not videos:raise RuntimeError("Aucune vidéo téléchargée. Vérifie les cookies et l'accès à la playlist.")
 archive=folder/(_stem(title)+".zip")
 manager.publish(jid,status="processing",message="Création de l'archive ZIP de la playlist…")
 with zipfile.ZipFile(archive,"w",compression=zipfile.ZIP_STORED,allowZip64=True) as z:
  for p in videos:z.write(p,Path(media.name)/p.relative_to(media))
 size=archive.stat().st_size
 manager.publish(jid,status="done",progress=100,filepath=str(archive),totalVideos=state["total"] or len(videos),completedVideos=len(videos),failedVideos=max(0,(state["total"] or len(videos))-len(videos)),downloadedBytes=size,totalBytes=size,filename=archive.name,message=f"Playlist prête : {len(videos)} vidéo(s).")
@download_bp.post("/playlist/download")
def playlist_start():
 d=request.get_json(silent=True) or {};url=validate_url(d.get("url"));quality=str(d.get("quality","720"))
 if quality not in {"360","480","720","1080","best"}:raise ValidationError("Qualité invalide.")
 title=str(d.get("title") or "Playlist YouTube")
 job=manager.create({"mediaType":"playlist","playlistTitle":title})
 manager.start(job.id,_playlist_job,job.id,url,quality,title,current_app.config["DOWNLOAD_DIR"])
 return jsonify({"downloadId":job.id,"status":"queued"}),202
@download_bp.get("/download/<job_id>/events")
def events(job_id):
 if not manager.get(job_id):raise NotFoundError("Téléchargement introuvable.")
 def stream():
  channel=manager.subscribe(job_id)
  try:
   while True:
    try:event=channel.get(timeout=15)
    except queue.Empty:
     yield ": keep-alive\\n\\n";continue
    yield "data: "+json.dumps(event)+"\\n\\n"
    if event.get("status") in {"done","error"}:break
  finally:manager.unsubscribe(job_id,channel)
 return Response(stream_with_context(stream()),mimetype="text/event-stream",headers={"Cache-Control":"no-cache","X-Accel-Buffering":"no"})
@download_bp.get("/download/<job_id>/file")
def file(job_id):
 job=manager.get(job_id)
 if not job:raise NotFoundError("Téléchargement introuvable.")
 if job.status!="done" or not job.filepath:raise ConflictError("Fichier pas encore prêt.")
 root=current_app.config["DOWNLOAD_DIR"].resolve();path=Path(job.filepath).resolve()
 if not path.is_relative_to(root) or not path.is_file():raise NotFoundError("Fichier introuvable.")
 return send_file(path,as_attachment=True,download_name=path.name,conditional=True)
