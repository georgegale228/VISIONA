import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from app.core.config import settings
from app.database.db import init_db
from app.api.routes.health import router as health_router
from app.api.routes.detection import router as detection_router
from app.api.routes.history import router as history_router
from app.api.routes.stats import router as stats_router
from app.api.routes.ocr import router as ocr_router
from app.api.routes.auth import router as auth_router
from app.api.routes.categories import router as categories_router
from app.api.routes.knowledge import router as knowledge_router


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        description="Plateforme intelligente de détection, de reconnaissance et de compréhension des objets par vision artificielle.",
        version="1.0.0-mvp",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Ensure storage dirs
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    # Mount uploads as static
    uploads_dir = settings.UPLOAD_DIR
    # StaticFiles needs absolute or existing path
    app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

    # Routers
    api_prefix = "/api"
    app.include_router(health_router, prefix=api_prefix, tags=["Health"])
    app.include_router(detection_router, prefix=api_prefix, tags=["Detection"])
    app.include_router(history_router, prefix=api_prefix, tags=["History"])
    app.include_router(stats_router, prefix=api_prefix, tags=["Stats"])
    app.include_router(ocr_router, prefix=api_prefix, tags=["OCR"])
    app.include_router(auth_router, prefix=api_prefix, tags=["Auth"])
    app.include_router(categories_router, prefix=api_prefix, tags=["Categories"])
    app.include_router(knowledge_router, prefix=api_prefix, tags=["Knowledge"])

    @app.on_event("startup")
    def on_startup():
        init_db()

    # Serve built frontend (production / single-container deploy)
    candidates = [
        Path(__file__).resolve().parents[1] / "static",  # /app/static when code is at /app/app/main.py
        Path(__file__).resolve().parents[2] / "static",  # project-root/static
        Path.cwd() / "static",
    ]
    static_dir = next((p for p in candidates if (p / "index.html").exists()), candidates[0])
    index_file = static_dir / "index.html"
    if index_file.exists():
        assets_dir = static_dir / "assets"
        if assets_dir.exists():
            app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

        @app.get("/")
        def root_frontend():
            return FileResponse(str(index_file))

        @app.get("/{full_path:path}")
        def spa_fallback(full_path: str):
            # Don't intercept API/docs/uploads
            if full_path.startswith(("api", "uploads", "docs", "redoc", "openapi.json")):
                return {"detail": "Not found"}
            target = static_dir / full_path
            if target.is_file():
                return FileResponse(str(target))
            return FileResponse(str(index_file))
    else:
        @app.get("/")
        def root():
            return {
                "name": settings.APP_NAME,
                "message": "Bienvenue sur l'API VISIONA.",
                "docs": "/docs",
                "health": "/api/health",
            }

    return app


app = create_app()
