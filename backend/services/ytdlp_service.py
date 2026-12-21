import socket
import yt_dlp
from config import Config
from services.format_service import build_formats
from utils.errors import MediaError


def _cookie_options():
    """Use an existing browser session when configured (e.g. chrome or firefox:default)."""
    setting = Config.YTDLP_COOKIES_FROM_BROWSER
    if not setting or setting.lower() in {"none", "false", "off", "0"}:
        return {}
    browser, _, profile = setting.partition(":")
    browser = browser.strip().lower()
    if not browser:
        return {}
    return {"cookiesfrombrowser": (browser, profile.strip() or None)}


def analyze_url(url, timeout=45):
    options = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "noplaylist": True,
        "socket_timeout": timeout,
        **_cookie_options(),
    }
    try:
        with yt_dlp.YoutubeDL(options) as ydl:
            info = ydl.extract_info(url, download=False)
    except (yt_dlp.utils.DownloadError, socket.timeout) as exc:
        message = str(exc)
        if "Sign in to confirm" in message or "not a bot" in message.lower():
            raise MediaError(
                "YouTube exige une session connectée. Connecte-toi à YouTube dans le navigateur configuré "
                "par YTDLP_COOKIES_FROM_BROWSER, puis redémarre le backend."
            ) from exc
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
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "format": f"{format_id}+bestaudio/best" if kind == "video" else format_id,
        "outtmpl": output,
        "merge_output_format": "mp4",
        "progress_hooks": [progress_hook],
        "continuedl": True,
        "overwrites": False,
        "socket_timeout": 30,
        **_cookie_options(),
        **({"postprocessors": [{"key": "FFmpegExtractAudio", "preferredcodec": extension, "preferredquality": "0"}]} if kind == "audio" else {}),
    }


def download(url, options):
    with yt_dlp.YoutubeDL(options) as ydl:
        code = ydl.download([url])
        if code:
            raise RuntimeError("yt-dlp a retourné une erreur.")
