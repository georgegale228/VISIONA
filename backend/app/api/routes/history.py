from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, func

from app.database.db import get_db
from app.models.entities import Analysis, Detection
from app.schemas.schemas import AnalysisOut, AnalysisSummary, DetectionOut

router = APIRouter()


@router.get("/history", response_model=List[AnalysisSummary])
def list_history(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    label: Optional[str] = Query(default=None),
    source_type: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Analysis)
    if source_type:
        q = q.filter(Analysis.source_type == source_type)
    if label:
        q = q.join(Detection).filter(Detection.label.ilike(f"%{label}%"))

    analyses = q.order_by(desc(Analysis.created_at)).offset(offset).limit(limit).all()

    out: List[AnalysisSummary] = []
    for a in analyses:
        labels = sorted({d.label for d in a.detections})
        out.append(AnalysisSummary(
            id=a.id,
            source_type=a.source_type,
            image_path=a.image_path,
            model_name=a.model_name,
            summary=a.summary,
            created_at=a.created_at,
            object_count=len(a.detections),
            unique_labels=labels,
        ))
    return out


@router.get("/history/{analysis_id}", response_model=AnalysisOut)
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    a = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Analyse introuvable.")

    counts: dict[str, int] = {}
    for d in a.detections:
        counts[d.label] = counts.get(d.label, 0) + 1

    return AnalysisOut(
        id=a.id,
        source_type=a.source_type,
        image_path=a.image_path,
        image_width=a.image_width,
        image_height=a.image_height,
        model_name=a.model_name,
        summary=a.summary,
        created_at=a.created_at,
        detections=[
            DetectionOut(
                id=d.id, label=d.label, confidence=d.confidence,
                x1=d.x1, y1=d.y1, x2=d.x2, y2=d.y2,
                track_id=d.track_id, description=d.description,
            ) for d in a.detections
        ],
        counts=counts,
    )


@router.delete("/history/{analysis_id}")
def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    a = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Analyse introuvable.")
    # optionally delete file
    if a.image_path:
        # image_path is like /uploads/xxx.jpg
        local = a.image_path.lstrip("/")
        # map /uploads/... to storage/uploads/...
        if local.startswith("uploads/"):
            local = os_path_join_uploads(local[len("uploads/"):])
        if local and os_exists(local):
            try:
                os_remove(local)
            except Exception:
                pass
    db.delete(a)
    db.commit()
    return {"status": "deleted", "id": analysis_id}


@router.delete("/history")
def clear_history(db: Session = Depends(get_db)):
    count = db.query(Analysis).count()
    db.query(Detection).delete()
    db.query(Analysis).delete()
    db.commit()
    return {"status": "cleared", "deleted_analyses": count}


def os_path_join_uploads(name: str) -> str:
    import os
    from app.core.config import settings
    return os.path.join(settings.UPLOAD_DIR, name)


def os_exists(path: str) -> bool:
    import os
    return os.path.exists(path)


def os_remove(path: str) -> None:
    import os
    os.remove(path)
