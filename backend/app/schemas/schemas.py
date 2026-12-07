from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime


class DetectionOut(BaseModel):
    id: int
    label: str
    confidence: float
    x1: float
    y1: float
    x2: float
    y2: float
    track_id: Optional[int] = None
    description: Optional[str] = None

    class Config:
        from_attributes = True


class AnalysisOut(BaseModel):
    id: int
    source_type: str
    image_path: Optional[str] = None
    image_width: Optional[int] = None
    image_height: Optional[int] = None
    model_name: str
    summary: Optional[str] = None
    created_at: datetime
    detections: List[DetectionOut] = []
    counts: dict[str, int] = {}

    class Config:
        from_attributes = True


class AnalysisSummary(BaseModel):
    id: int
    source_type: str
    image_path: Optional[str] = None
    model_name: str
    summary: Optional[str] = None
    created_at: datetime
    object_count: int = 0
    unique_labels: List[str] = []

    class Config:
        from_attributes = True


class DetectResponse(BaseModel):
    analysis_id: int
    source_type: str
    image_width: int
    image_height: int
    model_name: str
    detections: List[DetectionOut]
    counts: dict[str, int]
    total_objects: int
    summary: str
    annotated_image: Optional[str] = None  # base64 data URL when requested


class StatsOut(BaseModel):
    total_analyses: int
    total_detections: int
    unique_labels: int
    top_labels: List[dict[str, Any]]
    detections_by_day: List[dict[str, Any]]
    recent_analyses: List[AnalysisSummary]


class HealthOut(BaseModel):
    status: str
    app: str
    version: str
    model: str
    model_loaded: bool


class UserCreate(BaseModel):
    email: str
    full_name: str = ""
    password: str = Field(min_length=6)


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: Optional[str] = None


class CategoryOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    status: str
    samples_count: int
    created_at: datetime

    class Config:
        from_attributes = True
