import os
import re
import shutil
import sys
from pathlib import Path

import yt_dlp

from config import Config
from services.ytdlp_service import _cookie_options
from utils.errors import MediaError


def _find_program(name):
    found = shutil.which(name)
    if found:
        return found
    candidates = [
        os.path.expandvars(r"%LOCALAPPDATA%\\Microsoft\\WinGet\\Links"),
        r"C:\\Program Files\\FFmpeg\\bin",
        r"C:\\ffmpeg\\bin",
        r"C:\\Program Files\\nodejs",
    ]
    for folder in candidates:
        candidate = Path(folder) / f"{name}.exe"
        if candidate.is_file():
            return str(candidate)
    return None


def _dependencies():
    if sys.version_info < (3, 13):
        raise MediaError("Le téléchargement de playlists nécessite Python 3.13 minimum.")
    ffmpeg = _find_program("ffmpeg")
    node = _find_program("node")
    if not ffmpeg:
        raise MediaError("FFmpeg est introuvable. Installe FFmpeg puis redémarre le backend.")
    if not node:
        raise MediaError("Node.js est introuvable. Installe Node.js puis redémarre le backend.")
    return ffmpeg, node


def _safe_folder_name(value):
    name = re.sub(r'[<>:"/\\\\|?*\\x00-\\x1f]', "-", value or "Playlist")
    name = re.sub(r"\\s+", " ", name).strip(" .-_")
    return (name or "Playlist")[:120]


def _base_options(timeout=60):
    return {
        "quiet": True,
        "no_warnings": True,
        "socket_timeout": timeout,
        **_cookie_options(),
    }


def analyze_playlist(url, timeout=60):
    options = {
        **_base_options(timeout),
        "extract_flat": "in_playlist",
        "skip_download": True,
        "noplaylist": False,
    }
    try:
        with yt_dlp.YoutubeDL(options) as ydl:
            info = ydl.extract_info(url, download=False)
    except Exception as exc:
        message = str(exc)
        if "Sign in to confirm" in message or "not a bot" in message.lower():
            raise MediaError(
                "YouTube exige une session connectée. Configure YTDLP_COOKIES_FROM_BROWSER, "
                "connecte-toi à YouTube puis redémarre le backend."
            ) from exc
        raise MediaError("Impossible d'analyser cette playlist. Vérifie son URL et sa disponibilité.") from exc

    if not info:
        raise MediaError("Aucune information de playlist n'a été trouvée.")
    entries = []
    for position, entry in enumerate(info.get("entries") or [], start=1):
        if not entry:
            continue
        video_id = entry.get("id")
        video_url = entry.get("url") or entry.get("webpage_url")
        if not video_url and video_id:
            video_url = f"https://www.youtube.com/watch?v={video_id}"
        entries.append({
            "id": str(video_id or position),
            "title": entry.get("title") or f"Vidéo {position}",
            "url": video_url,
            "thumbnailUrl": entry.get("thumbnail"),
            "duration": entry.get("duration"),
            "index": entry.get("playlist_index") or position,
        })

    if not entries:
        raise MediaError("Cette playlist ne contient aucune vidéo accessible.")
    return {
        "title": info.get("title") or "Playlist sans titre",
        "thumbnailUrl": info.get("thumbnail"),
        "author": info.get("uploader") or info.get("channel") or "Auteur inconnu",
        "videoCount": len(entries),
        "videos": entries,
    }


def download_playlist(url, destination_root, resolution, scope, progress_hook):
    ffmpeg, node = _dependencies()
    quality = None if resolution == "best" else int(resolution)
    if quality:
        video_format = (
            f"bestvideo[height<={quality}]+bestaudio/"
            f"best[height<={quality}]"
        )
    else:
        video_format = "bestvideo+bestaudio/best"

    options = {
        **_base_options(60),
        "js_runtimes": {"node": {"path": node}},
        "ffmpeg_location": str(Path(ffmpeg).parent),
        "format": video_format,
        "outtmpl": str(destination_root / "%(playlist)s" / "%(playlist_index)02d - %(title)s.%(ext)s"),
        "merge_output_format": "mp4",
        "continuedl": True,
        "retries": 10,
        "fragment_retries": 10,
        "overwrites": False,
        "progress_hooks": [progress_hook],
        "noplaylist": False,
        "ignoreerrors": True,
        "windowsfilenames": True,
        "concurrent_fragment_downloads": 4,
    }
    if scope == "first3":
        options["playlist_items"] = "1:3"
    elif scope == "last3":
        # yt-dlp's negative playlist range selects the final entries.
        options["playlist_items"] = "-3:"
    elif scope != "all":
        raise MediaError("Sélection de playlist invalide.")

    with yt_dlp.YoutubeDL(options) as ydl:
        return ydl.download([url])
