from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
from pathlib import Path
import os

# Project root = VISIONA/
ROOT_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(ROOT_DIR / ".env", ROOT_DIR / "backend" / ".env", ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "VISIONA"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "change-me-in-production"

    BACKEND_HOST: str = "0.0.0.0"
    BACKEND_PORT: int = 8000
    FRONTEND_URL: str = "http://localhost:5173"

    DATABASE_URL: str = f"sqlite:///{(ROOT_DIR / 'storage' / 'visiona.db').as_posix()}"

    UPLOAD_DIR: str = str(ROOT_DIR / "storage" / "uploads")
    MAX_UPLOAD_MB: int = 10

    YOLO_MODEL: str = "yolov8n.pt"
    CONFIDENCE_THRESHOLD: float = 0.25
    IOU_THRESHOLD: float = 0.45

    OCR_LANG: str = "fr"

    @property
    def max_upload_bytes(self) -> int:
        return self.MAX_UPLOAD_MB * 1024 * 1024

    @property
    def cors_origins(self) -> List[str]:
        return [self.FRONTEND_URL, "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:3000"]


settings = Settings()

# Ensure storage dirs exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(os.path.join("storage"), exist_ok=True)
