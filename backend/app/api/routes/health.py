from fastapi import APIRouter
from app.core.config import settings
from app.services.detection.detector import is_model_loaded, model_name
from app.schemas.schemas import HealthOut

router = APIRouter()


@router.get("/health", response_model=HealthOut)
def health():
    return HealthOut(
        status="ok",
        app=settings.APP_NAME,
        version="1.0.0-mvp",
        model=model_name(),
        model_loaded=is_model_loaded(),
    )
