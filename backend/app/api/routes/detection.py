from __future__ import annotations
import os
import uuid
import base64
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Query, Form
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.db import get_db
from app.models.entities import Analysis, Detection
from app.schemas.schemas import DetectResponse, DetectionOut
from app.services.detection.detector import detect
from app.services.description.describer import describe_label

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}


def _save_upload(data: bytes, filename: str) -> str:
    ext = os.path.splitext(filename or "")[1].lower() or ".jpg"
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        ext = ".jpg"
    name = f"{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}{ext}"
    path = os.path.join(settings.UPLOAD_DIR, name)
    with open(path, "wb") as f:
        f.write(data)
    # return web-relative path
    return f"/uploads/{name}"


def _persist_analysis(
    db: Session,
    *,
    source_type: str,
    image_path: Optional[str],
    result: dict,
) -> Analysis:
    analysis = Analysis(
        source_type=source_type,
        image_path=image_path,
        image_width=result["width"],
        image_height=result["height"],
        model_name=result["model_name"],
        summary=result["summary"],
    )
    db.add(analysis)
    db.flush()  # get id

    for det in result["detections"]:
        db.add(Detection(
            analysis_id=analysis.id,
            label=det["label"],
            confidence=det["confidence"],
            x1=det["x1"],
            y1=det["y1"],
            x2=det["x2"],
            y2=det["y2"],
            track_id=det.get("track_id"),
            description=describe_label(det["label"], det["confidence"]),
        ))
    db.commit()
    db.refresh(analysis)
    return analysis


def _build_response(analysis: Analysis, result: dict) -> DetectResponse:
    det_out = [
        DetectionOut(
            id=d.id,
            label=d.label,
            confidence=d.confidence,
            x1=d.x1, y1=d.y1, x2=d.x2, y2=d.y2,
            track_id=d.track_id,
            description=d.description,
        )
        for d in analysis.detections
    ]
    return DetectResponse(
        analysis_id=analysis.id,
        source_type=analysis.source_type,
        image_width=result["width"],
        image_height=result["height"],
        model_name=result["model_name"],
        detections=det_out,
        counts=result["counts"],
        total_objects=result["total_objects"],
        summary=result["summary"],
        annotated_image=result.get("annotated_image"),
    )


@router.post("/detect/image", response_model=DetectResponse)
async def detect_image(
    file: UploadFile = File(...),
    conf: float = Query(default=None),
    iou: float = Query(default=None),
    annotate: bool = Query(default=True),
    save: bool = Query(default=True),
    source_type: str = Query(default="image"),
    db: Session = Depends(get_db),
):
    if file.content_type and file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"Type de fichier non supporté: {file.content_type}. Utilisez JPEG, PNG ou WebP.")

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Fichier vide.")
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(status_code=400, detail=f"Fichier trop volumineux (max {settings.MAX_UPLOAD_MB} Mo).")

    try:
        result = detect(data, conf=conf, iou=iou, return_annotated=annotate)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la détection: {e}")

    image_path = _save_upload(data, file.filename or "image.jpg") if save else None
    analysis = _persist_analysis(db, source_type=source_type, image_path=image_path, result=result)
    return _build_response(analysis, result)


@router.post("/detect/frame", response_model=DetectResponse)
async def detect_frame(
    file: UploadFile = File(...),
    conf: float = Query(default=None),
    iou: float = Query(default=None),
    annotate: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    """
    Detect objects from a single webcam frame. By default does not persist the image to save space,
    but DOES store the analysis record. Set annotate=true to get the annotated image back.
    """
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Frame vide.")
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(status_code=400, detail="Frame trop volumineuse.")

    try:
        result = detect(data, conf=conf, iou=iou, return_annotated=annotate)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la détection: {e}")

    analysis = _persist_analysis(db, source_type="webcam", image_path=None, result=result)
    return _build_response(analysis, result)
