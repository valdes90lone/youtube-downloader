import logging
from flask import Flask
from flask_cors import CORS
from config import Config
from routes.analyze import analyze_bp
from routes.download import download_bp
from routes.playlist import playlist_bp
from routes.system import system_bp
from utils.errors import register_error_handlers

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    app.config["DOWNLOAD_DIR"].mkdir(parents=True, exist_ok=True)
    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})
    app.register_blueprint(system_bp)
    app.register_blueprint(analyze_bp)
    app.register_blueprint(download_bp)
    app.register_blueprint(playlist_bp)
    register_error_handlers(app)
    return app

app = create_app()

if __name__ == "__main__":
    app.run(host=Config.HOST, port=Config.PORT, debug=Config.DEBUG, threaded=True)
