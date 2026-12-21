from flask import Blueprint, current_app, jsonify, request

from services.download_manager import manager
from services.playlist_service import analyze_playlist, download_playlist
from utils.errors import MediaError, ValidationError
from utils.validators import validate_url

playlist_bp = Blueprint("playlist", __name__, url_prefix="/api/playlist")


@playlist_bp.post("/analyze")
def analyze():
    data = request.get_json(silent=True) or {}
    url = validate_url(data.get("url"))
    return jsonify(analyze_playlist(url, current_app.config["ANALYZE_TIMEOUT"]))


def _execute_playlist(job_id, url, resolution, scope, total_videos, download_dir):
    selected_count = total_videos if scope == "all" else min(3, total_videos)
    current_title = {"value": "Préparation de la playlist"}

    def progress_hook(data):
        status = data.get("status")
        info = data.get("info_dict") or {}
        title = info.get("title") or current_title["value"]
        playlist_index = info.get("playlist_index") or data.get("playlist_index") or 1
        playlist_count = info.get("playlist_count") or data.get("playlist_count") or total_videos
        ordinal = info.get("playlist_autonumber") or data.get("playlist_autonumber")
        if ordinal is None:
            ordinal = playlist_index
            if scope == "last3":
                ordinal -= max(0, playlist_count - selected_count)
        ordinal = min(selected_count, max(1, int(ordinal)))
        current_title["value"] = title

        if status == "downloading":
            total = data.get("total_bytes") or data.get("total_bytes_estimate")
            downloaded = data.get("downloaded_bytes") or 0
            item_progress = downloaded * 100 / total if total else 0
            overall = min(99, ((ordinal - 1 + item_progress / 100) / selected_count) * 100)
            manager.publish(
                job_id, "downloading", progress=round(overall, 1),
                message=f"Vidéo {ordinal}/{selected_count} : {title}",
            )
        elif status == "finished":
            overall = min(99, (ordinal / selected_count) * 100)
            manager.publish(
                job_id, "processing", progress=round(overall, 1),
                message=f"Vidéo {ordinal}/{selected_count} terminée : {title}",
            )

    try:
        result = download_playlist(url, download_dir, resolution, scope, progress_hook)
    except MediaError as exc:
        manager.publish(job_id, "error", message=exc.message)
        return

    if result:
        manager.publish(
            job_id, "done", progress=100,
            message="Playlist terminée. Certaines vidéos ont pu être ignorées ; consulte le dossier de destination.",
        )
    else:
        manager.publish(
            job_id, "done", progress=100,
            message="Téléchargement de la playlist terminé. Les fichiers sont enregistrés dans le dossier de téléchargements.",
        )


@playlist_bp.post("/download")
def start():
    data = request.get_json(silent=True) or {}
    url = validate_url(data.get("url"))
    scope = data.get("scope", "all")
    resolution = data.get("resolution", 720)
    total_videos = data.get("totalVideos")
    if scope not in {"all", "first3", "last3"}:
        raise ValidationError("Sélection de playlist invalide.")
    if resolution != "best" and resolution not in {360, 480, 720, 1080}:
        raise ValidationError("Résolution invalide.")
    if not isinstance(total_videos, int) or isinstance(total_videos, bool) or not 1 <= total_videos <= 10000:
        raise ValidationError("Nombre de vidéos de la playlist invalide.")

    directory = current_app.config["DOWNLOAD_DIR"]
    job = manager.create()
    manager.start(
        job.id, _execute_playlist, job.id, url, resolution, scope,
        total_videos, directory,
    )
    return jsonify({"downloadId": job.id, "status": "queued"}), 202
