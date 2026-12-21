import shutil
from flask import Blueprint, current_app, jsonify
system_bp = Blueprint("system", __name__, url_prefix="/api")

@system_bp.get("/health")
def health():
    return jsonify({"status": "ok"})

@system_bp.get("/system/status")
def status():
    ffmpeg = shutil.which("ffmpeg")
    return jsonify({"ok": True, "dependencies": [
        {"name": "yt-dlp", "status": "functional"},
        {"name": "ffmpeg", "status": "present" if ffmpeg else "missing"},
        {"name": "download-directory", "status": "writable" if current_app.config["DOWNLOAD_DIR"].exists() else "missing"},
    ]})
