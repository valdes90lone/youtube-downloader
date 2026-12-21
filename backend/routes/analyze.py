from flask import Blueprint, current_app, jsonify, request
from services.ytdlp_service import analyze_url
from utils.validators import validate_url
analyze_bp = Blueprint("analyze", __name__, url_prefix="/api")

@analyze_bp.post("/analyze")
def analyze():
    data = request.get_json(silent=True) or {}
    result = analyze_url(validate_url(data.get("url")), current_app.config["ANALYZE_TIMEOUT"])
    return jsonify(result)
