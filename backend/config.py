import os
from pathlib import Path
from dotenv import load_dotenv
BASE_DIR=Path(__file__).resolve().parent
load_dotenv(BASE_DIR/".env")
def _path(value):
    if not value or not value.strip():
        return None
    path = Path(value).expanduser()
    return (path if path.is_absolute() else BASE_DIR / path).resolve()
class Config:
 HOST=os.getenv("HOST","127.0.0.1"); PORT=int(os.getenv("PORT","5000")); DEBUG=os.getenv("FLASK_DEBUG","true").lower()=="true"
 CORS_ORIGINS=[x.strip() for x in os.getenv("CORS_ORIGINS","http://localhost:5173,http://127.0.0.1:5173").split(",") if x.strip()]
 DOWNLOAD_DIR=Path(os.getenv("DOWNLOAD_DIR",str(BASE_DIR/"downloads"))).expanduser().resolve()
 ANALYZE_TIMEOUT=int(os.getenv("ANALYZE_TIMEOUT","90")); MAX_CONCURRENT_DOWNLOADS=max(1,int(os.getenv("MAX_CONCURRENT_DOWNLOADS","2")))
 YTDLP_COOKIES_FROM_BROWSER=os.getenv("YTDLP_COOKIES_FROM_BROWSER","").strip()
 YTDLP_COOKIES_FILE=_path(os.getenv("YTDLP_COOKIES_FILE",""))
 FFMPEG_LOCATION=os.getenv("FFMPEG_LOCATION","").strip() or None
 NODE_LOCATION=os.getenv("NODE_LOCATION","").strip() or None
 PLAYLIST_MAX_ENTRIES=max(1,int(os.getenv("PLAYLIST_MAX_ENTRIES","500")))
