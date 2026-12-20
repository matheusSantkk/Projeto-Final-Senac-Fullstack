import os
from pathlib import Path

from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from routes.assentos import assentos_bp
from routes.auth import auth_bp
from routes.avaliacoes import avaliacoes_bp
from routes.fidelidade import fidelidade_bp
from routes.filmes import filmes_bp
from routes.grupos import grupos_bp
from routes.pedidos import pedidos_bp
from routes.produtos import produtos_bp
from routes.sessoes import sessoes_bp
from services.sqlite_store import SQLiteStore
from services.store import ApiError


def load_env_file():
    env_path = Path(__file__).with_name(".env")
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key, value = stripped.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


def create_app(test_config=None):
    load_env_file()
    app = Flask(__name__)
    app.config.update(
        CORS_ORIGINS=[
            origin.strip()
            for origin in os.environ.get(
                "CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173,"
                "http://localhost:4173,http://127.0.0.1:4173",
            ).split(",")
            if origin.strip()
        ],
        TOKEN_TTL_HOURS=24,
        DATABASE_PATH=os.environ.get(
            "DATABASE_PATH",
            str(Path(__file__).with_name("cinemax.sqlite3")),
        ),
    )
    if test_config:
        app.config.update(test_config)
        if test_config.get("TESTING") and "DATABASE_PATH" not in test_config:
            app.config["DATABASE_PATH"] = ":memory:"
    database_path = str(app.config["DATABASE_PATH"])
    if database_path != ":memory:" and not Path(database_path).is_absolute():
        app.config["DATABASE_PATH"] = str(Path(__file__).parent / database_path)
    app.config["STORE"] = SQLiteStore(app.config["DATABASE_PATH"])

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        allow_headers=["Authorization", "Content-Type"],
        methods=["GET", "POST", "OPTIONS"],
    )

    @app.errorhandler(ApiError)
    def handle_api_error(error):
        return (
            jsonify(
                {
                    "error": {
                        "code": error.code,
                        "message": error.message,
                    }
                }
            ),
            error.status,
        )

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        return (
            jsonify(
                {
                    "error": {
                        "code": error.name.lower().replace(" ", "_"),
                        "message": error.description,
                    }
                }
            ),
            error.code,
        )

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "storage": "sqlite"})

    for blueprint in (
        auth_bp,
        filmes_bp,
        sessoes_bp,
        assentos_bp,
        produtos_bp,
        pedidos_bp,
        grupos_bp,
        fidelidade_bp,
        avaliacoes_bp,
    ):
        app.register_blueprint(blueprint, url_prefix="/api")
    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", "5000")),
        debug=os.environ.get("DEBUG", "false").lower() == "true",
    )
