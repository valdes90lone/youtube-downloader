import logging
from flask import jsonify

logger = logging.getLogger("video_downloader")

class AppError(Exception):
    status_code = 400
    def __init__(self, message, status_code=None, code=None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code or self.status_code
        self.code = code or self.__class__.__name__

class ValidationError(AppError): status_code = 400
class NotFoundError(AppError): status_code = 404
class MediaError(AppError): status_code = 422
class DependencyError(AppError): status_code = 503
class ConflictError(AppError): status_code = 409

def register_error_handlers(app):
    @app.errorhandler(AppError)
    def handle_app_error(error):
        return jsonify({"error": error.code, "message": error.message}), error.status_code

    @app.errorhandler(404)
    def handle_404(_error):
        return jsonify({"error": "NotFound", "message": "Ressource introuvable."}), 404

    @app.errorhandler(Exception)
    def handle_unexpected(error):
        logger.exception("Erreur interne")
        return jsonify({"error": "InternalError", "message": "Une erreur interne est survenue."}), 500
