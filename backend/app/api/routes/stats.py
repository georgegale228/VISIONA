from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.database.db import get_db
from app.models.entities import Analysis, Detection
from app.schemas.schemas import StatsOut, AnalysisSummary

router = APIRouter()


@router.get("/stats", response_model=StatsOut)
def get_stats(db: Session = Depends(get_db)):
    total_analyses = db.query(func.count(Analysis.id)).scalar() or 0
    total_detections = db.query(func.count(Detection.id)).scalar() or 0
    unique_labels = db.query(func.count(func.distinct(Detection.label))).scalar() or 0

    top = (
        db.query(Detection.label, func.count(Detection.id).label("count"))
        .group_by(Detection.label)
        .order_by(desc("count"))
        .limit(10)
        .all()
    )
    top_labels = [{"label": label, "count": count} for label, count in top]

    # detections per day (last 14 days worth of data present)
    by_day_rows = (
        db.query(func.date(Analysis.created_at).label("day"), func.count(Detection.id).label("count"))
        .join(Detection, Detection.analysis_id == Analysis.id)
        .group_by(func.date(Analysis.created_at))
        .order_by(func.date(Analysis.created_at))
        .limit(30)
        .all()
    )
    detections_by_day = [{"day": str(day), "count": count} for day, count in by_day_rows]

    recent = db.query(Analysis).order_by(desc(Analysis.created_at)).limit(5).all()
    recent_out: List[AnalysisSummary] = []
    for a in recent:
        labels = sorted({d.label for d in a.detections})
        recent_out.append(AnalysisSummary(
            id=a.id,
            source_type=a.source_type,
            image_path=a.image_path,
            model_name=a.model_name,
            summary=a.summary,
            created_at=a.created_at,
            object_count=len(a.detections),
            unique_labels=labels,
        ))

    return StatsOut(
        total_analyses=total_analyses,
        total_detections=total_detections,
        unique_labels=unique_labels,
        top_labels=top_labels,
        detections_by_day=detections_by_day,
        recent_analyses=recent_out,
    )
