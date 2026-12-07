from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.ocr.ocr_service import extract_text
from app.core.config import settings

router = APIRouter()


@router.post("/ocr")
async def ocr_image(file: UploadFile = File(...)):
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Fichier vide.")
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(status_code=400, detail="Fichier trop volumineux.")
    result = extract_text(data)
    return result
