import json, logging, queue
from pathlib import Path
from flask import Blueprint, Response, current_app, jsonify, request, send_file, stream_with_context
from services.download_manager import manager
from services.ytdlp_service import build_download_options, download
from utils.errors import ConflictError, NotFoundError
from utils.validators import validate_filename, validate_format_id, validate_url

download_bp = Blueprint("download", __name__, url_prefix="/api")
logger = logging.getLogger("video_downloader")

def _execute(job_id, url, filename, format_id, kind, extension, directory):
    def progress_hook(data):
        if data.get("status") == "downloading":
            total = data.get("total_bytes") or data.get("total_bytes_estimate")
            downloaded = data.get("downloaded_bytes") or 0
            percent = round(downloaded * 100 / total, 1) if total else None
            manager.publish(job_id, "downloading", progress=percent)
        elif data.get("status") == "finished":
            manager.publish(job_id, "processing", progress=99, message="Finalisation du fichier…")
    options = build_download_options(directory, filename, format_id, kind, extension, progress_hook)
    download(url, options)
    matches = [p for p in directory.glob(f"{filename}.*") if p.is_file() and p.suffix.lower() not in {".part", ".ytdl"}]
    if not matches:
        raise RuntimeError("Fichier final introuvable après téléchargement.")
    final_file = max(matches, key=lambda p: p.stat().st_mtime)
    manager.publish(job_id, "done", progress=100, filepath=str(final_file))

@download_bp.post("/download")
def start():
    data = request.get_json(silent=True) or {}
    url = validate_url(data.get("url"))
    format_id = validate_format_id(data.get("formatId"))
    kind = data.get("kind")
    extension = data.get("extension")
    if kind not in {"video", "audio"} or extension not in {"mp4", "webm", "mp3", "m4a", "wav"}:
        from utils.errors import ValidationError
        raise ValidationError("Type ou extension de format invalide.")
    filename = Path(validate_filename(data.get("fileName"))).stem
    directory = current_app.config["DOWNLOAD_DIR"]
    job = manager.create()
    manager.start(job.id, _execute, job.id, url, filename, format_id, kind, extension, directory)
    return jsonify({"downloadId": job.id, "status": "queued"}), 202

@download_bp.get("/download/<job_id>/events")
def events(job_id):
    if not manager.get(job_id): raise NotFoundError("Téléchargement introuvable.")
    def generate():
        channel = manager.subscribe(job_id)
        try:
            while True:
                try: event = channel.get(timeout=15)
                except queue.Empty:
                    yield ": keep-alive\\n\\n"
                    continue
                yield f"data: {json.dumps(event)}\\n\\n"
                if event.get("status") in {"done", "error"}: break
        finally:
            manager.unsubscribe(job_id, channel)
    return Response(stream_with_context(generate()), mimetype="text/event-stream",
        headers={"Cache-Control":"no-cache", "X-Accel-Buffering":"no"})

@download_bp.get("/download/<job_id>/file")
def file(job_id):
    job = manager.get(job_id)
    if not job: raise NotFoundError("Téléchargement introuvable.")
    if job.status != "done" or not job.filepath: raise ConflictError("Le fichier n'est pas encore prêt.")
    path = Path(job.filepath).resolve()
    if path.parent != current_app.config["DOWNLOAD_DIR"].resolve() or not path.is_file():
        raise NotFoundError("Fichier de téléchargement introuvable.")
    return send_file(path, as_attachment=True, download_name=path.name, conditional=True)
