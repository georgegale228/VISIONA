from __future__ import annotations
import base64
import io
import threading
from typing import List, Dict, Any, Optional, Tuple
from PIL import Image, ImageDraw, ImageFont
import numpy as np

from app.core.config import settings

_model = None
_model_lock = threading.Lock()
_model_name_loaded: Optional[str] = None


def get_model():
    global _model, _model_name_loaded
    if _model is not None:
        return _model
    with _model_lock:
        if _model is None:
            from ultralytics import YOLO
            _model = YOLO(settings.YOLO_MODEL)
            _model_name_loaded = settings.YOLO_MODEL
    return _model


def is_model_loaded() -> bool:
    return _model is not None


def model_name() -> str:
    return _model_name_loaded or settings.YOLO_MODEL


# Color palette for boxes
_PALETTE = [
    (37, 99, 235), (16, 185, 129), (245, 158, 11), (239, 68, 68),
    (139, 92, 246), (236, 72, 153), (20, 184, 166), (249, 115, 22),
    (99, 102, 241), (34, 197, 94),
]


def _color_for(label: str) -> Tuple[int, int, int]:
    return _PALETTE[sum(ord(c) for c in label) % len(_PALETTE)]


def _load_image(source: Any) -> Image.Image:
    if isinstance(source, Image.Image):
        return source.convert("RGB")
    if isinstance(source, (bytes, bytearray)):
        return Image.open(io.BytesIO(source)).convert("RGB")
    if isinstance(source, str):
        return Image.open(source).convert("RGB")
    if isinstance(source, np.ndarray):
        return Image.fromarray(source).convert("RGB")
    raise ValueError("Unsupported image source")


def annotate_image(image: Image.Image, detections: List[Dict[str, Any]]) -> Image.Image:
    img = image.copy().convert("RGB")
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 16)
    except Exception:
        font = ImageFont.load_default()

    for det in detections:
        x1, y1, x2, y2 = det["x1"], det["y1"], det["x2"], det["y2"]
        label = det["label"]
        conf = det["confidence"]
        color = _color_for(label)
        # box
        draw.rectangle([x1, y1, x2, y2], outline=color, width=3)
        text = f"{label} {conf*100:.0f}%"
        # text background
        bbox = draw.textbbox((x1, y1), text, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        pad = 4
        ty = max(0, y1 - th - pad * 2)
        draw.rectangle([x1, ty, x1 + tw + pad * 2, ty + th + pad * 2], fill=color)
        draw.text((x1 + pad, ty + pad), text, fill=(255, 255, 255), font=font)
    return img


def image_to_data_url(image: Image.Image, fmt: str = "JPEG", quality: int = 85) -> str:
    buf = io.BytesIO()
    image.save(buf, format=fmt, quality=quality)
    b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
    mime = "image/jpeg" if fmt.upper() == "JPEG" else f"image/{fmt.lower()}"
    return f"data:{mime};base64,{b64}"


def detect(
    source: Any,
    conf: Optional[float] = None,
    iou: Optional[float] = None,
    return_annotated: bool = True,
) -> Dict[str, Any]:
    """
    Run YOLO detection on an image source.
    Returns dict with detections, counts, summary, dimensions, annotated image (data url).
    """
    model = get_model()
    image = _load_image(source)
    w, h = image.size

    conf_th = conf if conf is not None else settings.CONFIDENCE_THRESHOLD
    iou_th = iou if iou is not None else settings.IOU_THRESHOLD

    results = model.predict(source=np.array(image), conf=conf_th, iou=iou_th, verbose=False)
    detections: List[Dict[str, Any]] = []
    counts: Dict[str, int] = {}

    if results:
        r = results[0]
        names = r.names
        boxes = r.boxes
        if boxes is not None:
            for box in boxes:
                cls_id = int(box.cls[0].item())
                label = names.get(cls_id, str(cls_id))
                confidence = float(box.conf[0].item())
                x1, y1, x2, y2 = [float(v) for v in box.xyxy[0].tolist()]
                detections.append({
                    "label": label,
                    "confidence": round(confidence, 4),
                    "x1": round(x1, 2),
                    "y1": round(y1, 2),
                    "x2": round(x2, 2),
                    "y2": round(y2, 2),
                })
                counts[label] = counts.get(label, 0) + 1

    # sort by confidence desc
    detections.sort(key=lambda d: d["confidence"], reverse=True)

    total = len(detections)
    if total == 0:
        summary = "Aucun objet détecté avec le seuil de confiance actuel."
    else:
        parts = [f"{n} {lbl}{'s' if n > 1 else ''}" for lbl, n in counts.items()]
        summary = f"{total} objet(s) détecté(s) : " + ", ".join(parts) + "."

    annotated = None
    if return_annotated:
        annotated_img = annotate_image(image, detections)
        annotated = image_to_data_url(annotated_img)

    return {
        "width": w,
        "height": h,
        "detections": detections,
        "counts": counts,
        "total_objects": total,
        "summary": summary,
        "annotated_image": annotated,
        "model_name": model_name(),
    }
