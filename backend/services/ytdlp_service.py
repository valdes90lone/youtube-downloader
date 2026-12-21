import socket
import yt_dlp
from services.format_service import build_formats
from utils.errors import MediaError

def analyze_url(url, timeout=30):
    options = {"quiet": True, "no_warnings": True, "skip_download": True, "noplaylist": True, "socket_timeout": timeout}
    try:
        with yt_dlp.YoutubeDL(options) as ydl:
            info = ydl.extract_info(url, download=False)
    except (yt_dlp.utils.DownloadError, socket.timeout) as exc:
        raise MediaError("Impossible d'analyser cette vidéo. Elle peut être indisponible ou non prise en charge.") from exc
    if not info:
        raise MediaError("Aucune information vidéo n'a été trouvée.")
    return {
        "title": info.get("title") or "Vidéo sans titre",
        "platform": "YouTube",
        "duration": info.get("duration"),
        "thumbnailUrl": info.get("thumbnail"),
        "author": info.get("uploader") or info.get("channel") or "Auteur inconnu",
        **_split_formats(build_formats(info)),
    }

def _split_formats(payload):
    return {"videoFormats": payload["video"], "audioFormats": payload["audio"]}

def build_download_options(directory, filename, format_id, kind, extension, progress_hook):
    output = str(directory / f"{filename}.%(ext)s")
    return {
        "quiet": True, "no_warnings": True, "noplaylist": True,
        "format": f"{format_id}+bestaudio/best" if kind == "video" else format_id,
        "outtmpl": output, "merge_output_format": "mp4",
        "progress_hooks": [progress_hook], "continuedl": True,
        "overwrites": False,
        **({"postprocessors": [{"key": "FFmpegExtractAudio", "preferredcodec": extension, "preferredquality": "0"}]} if kind == "audio" else {}),
    }

def download(url, options):
    with yt_dlp.YoutubeDL(options) as ydl:
        code = ydl.download([url])
        if code:
            raise RuntimeError("yt-dlp a retourné une erreur.")
