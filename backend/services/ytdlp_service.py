import shutil,socket,yt_dlp
from config import Config
from services.format_service import build_formats
from utils.errors import MediaError
def _auth():
 o={}
 p=Config.YTDLP_COOKIES_FILE
 if p:
  if not p.is_file():raise MediaError(f"Fichier cookies introuvable : {p}")
  o["cookiefile"]=str(p)
 elif Config.YTDLP_COOKIES_FROM_BROWSER:
  b,_,profile=Config.YTDLP_COOKIES_FROM_BROWSER.partition(":")
  o["cookiesfrombrowser"]=(b.strip().lower(),profile.strip() or None)
 return o
def _runtime():
 o={};node=Config.NODE_LOCATION or shutil.which("node");ff=Config.FFMPEG_LOCATION or shutil.which("ffmpeg")
 if node:o["js_runtimes"]={"node":{"path":node}}
 if ff:o["ffmpeg_location"]=ff
 return o
def common_options(timeout=60):
 return {"quiet":True,"no_warnings":True,"socket_timeout":timeout,"retries":10,"fragment_retries":10,"continuedl":True,**_auth(),**_runtime()}
def _media_error(exc):
 d=str(exc).lower()
 if "dpapi" in d or "failed to decrypt" in d:raise MediaError("Échec DPAPI Windows : utilise un fichier cookies.txt plutôt que les cookies du navigateur.") from exc
 if "sign in to confirm" in d or "not a bot" in d:raise MediaError("YouTube exige une session connectée. Configure YTDLP_COOKIES_FILE avec un export cookies.txt.") from exc
 raise MediaError("Impossible d'accéder à ce média. Vérifie l'URL, les droits et la connexion.") from exc
def analyze_url(url,timeout=90):
 try:
  with yt_dlp.YoutubeDL({**common_options(timeout),"skip_download":True,"noplaylist":True}) as y:info=y.extract_info(url,download=False)
 except (yt_dlp.utils.DownloadError,socket.timeout) as e:_media_error(e)
 if not info:raise MediaError("Aucune information vidéo trouvée.")
 return {"title":info.get("title") or "Vidéo sans titre","platform":info.get("extractor_key") or "YouTube","duration":info.get("duration"),"thumbnailUrl":info.get("thumbnail"),"author":info.get("uploader") or info.get("channel") or "Auteur inconnu",**{ "videoFormats":build_formats(info)["video"],"audioFormats":build_formats(info)["audio"]}}
def analyze_playlist(url,timeout=90,max_entries=500):
 try:
  with yt_dlp.YoutubeDL({**common_options(timeout),"skip_download":True,"extract_flat":"in_playlist","noplaylist":False,"ignoreerrors":True,"playlistend":max_entries}) as y:info=y.extract_info(url,download=False)
 except (yt_dlp.utils.DownloadError,socket.timeout) as e:_media_error(e)
 entries=[e for e in (info or {}).get("entries",[]) if e]
 if not entries:raise MediaError("Aucune vidéo accessible dans cette playlist.")
 return {"title":info.get("title") or "Playlist YouTube","thumbnailUrl":info.get("thumbnail"),"uploader":info.get("uploader") or info.get("channel") or "Chaîne inconnue","videoCount":len(entries),"truncated":len(entries)>=max_entries,"entries":[{"id":str(e.get("id") or ""),"title":e.get("title") or "Vidéo sans titre","url":e.get("url") or e.get("webpage_url") or "","duration":e.get("duration"),"thumbnailUrl":e.get("thumbnail")} for e in entries]}
def build_download_options(directory,filename,format_id,kind,extension,hook):
 fmt=f"{format_id}+bestaudio/best" if kind=="video" else format_id
 return {**common_options(),"noplaylist":True,"format":fmt,"outtmpl":str(directory/f"{filename}.%(ext)s"),"merge_output_format":"mp4","progress_hooks":[hook],"overwrites":False,"windowsfilenames":True,**({"postprocessors":[{"key":"FFmpegExtractAudio","preferredcodec":extension,"preferredquality":"0"}]} if kind=="audio" else {})}
def build_playlist_options(directory,quality,hook,playlist_hook):
 fmt="bestvideo+bestaudio/best" if quality=="best" else f"bestvideo[height<={int(quality)}]+bestaudio/best[height<={int(quality)}]"
 return {**common_options(90),"noplaylist":False,"format":fmt,"outtmpl":str(directory/"%(playlist_index)02d - %(title).180B.%(ext)s"),"merge_output_format":"mp4","progress_hooks":[hook],"playlist_hooks":[playlist_hook],"ignoreerrors":True,"windowsfilenames":True,"concurrent_fragment_downloads":4,"extractor_retries":5}
def download(url,options):
 with yt_dlp.YoutubeDL(options) as y:
  code=y.download([url])
  if code:raise RuntimeError("yt-dlp a signalé une erreur pendant le téléchargement.")
