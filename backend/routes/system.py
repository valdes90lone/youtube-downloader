import shutil,os
from flask import Blueprint,current_app,jsonify
import yt_dlp
system_bp=Blueprint("system",__name__,url_prefix="/api")
@system_bp.get("/health")
def health():
 return jsonify({"status":"ok"})
@system_bp.get("/system/status")
def status():
 folder=current_app.config["DOWNLOAD_DIR"];ff=current_app.config.get("FFMPEG_LOCATION") or shutil.which("ffmpeg");node=current_app.config.get("NODE_LOCATION") or shutil.which("node")
 try:
  folder.mkdir(parents=True,exist_ok=True);writable=os.access(folder,os.W_OK)
 except OSError:writable=False
 cookie=current_app.config.get("YTDLP_COOKIES_FILE")
 return jsonify({"ok":writable,"dependencies":[
  {"name":"yt-dlp","status":"present","version":yt_dlp.version.__version__},
  {"name":"ffmpeg","status":"present" if ff else "missing","path":ff},
  {"name":"node","status":"present" if node else "missing","path":node},
  {"name":"download-directory","status":"writable" if writable else "not-writable"},
  {"name":"youtube-cookies","status":"configured" if cookie and cookie.is_file() else "not-configured"}
 ]})
