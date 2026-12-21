import re
from urllib.parse import urlparse
from utils.errors import ValidationError

YOUTUBE_HOSTS = {"youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "www.youtu.be"}

def validate_url(value):
    if not isinstance(value, str) or not value.strip():
        raise ValidationError("Le champ url est requis.")
    parsed = urlparse(value.strip())
    host = (parsed.hostname or "").lower()
    if parsed.scheme not in {"http", "https"} or host not in YOUTUBE_HOSTS or parsed.username or parsed.password:
        raise ValidationError("Seules les URL YouTube valides sont acceptées.")
    return value.strip()

def validate_format_id(value):
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,40}", value):
        raise ValidationError("Identifiant de format invalide.")
    return value

def validate_filename(value):
    if not isinstance(value, str) or not value.strip():
        raise ValidationError("Le nom du fichier est requis.")
    name = value.strip()
    if len(name) > 160 or name in {".", ".."} or re.search(r'[<>:"/\\|?*\x00-\x1f]', name):
        raise ValidationError("Nom de fichier invalide.")
    return name
