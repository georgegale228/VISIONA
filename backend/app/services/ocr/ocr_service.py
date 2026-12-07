"""
OCR service. Uses pytesseract when available.
Degrades gracefully if tesseract is not installed.
"""
from __future__ import annotations
from typing import Dict, Any
from PIL import Image
import io


def extract_text(image_bytes: bytes, lang: str = "fra+eng") -> Dict[str, Any]:
    try:
        import pytesseract
    except Exception as e:
        return {
            "available": False,
            "text": "",
            "error": "pytesseract n'est pas installé. Ajoutez-le au requirements et installez Tesseract OCR.",
            "detail": str(e),
        }

    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception as e:
        return {"available": False, "text": "", "error": f"Image invalide: {e}"}

    try:
        text = pytesseract.image_to_string(image, lang=lang)
        # Basic confidence via image_to_data
        data = pytesseract.image_to_data(image, lang=lang, output_type=pytesseract.Output.DICT)
        confs = [int(c) for c in data.get("conf", []) if str(c) not in ("-1", "-1.0")]
        avg_conf = round(sum(confs) / len(confs), 2) if confs else None
        return {
            "available": True,
            "text": text.strip(),
            "average_confidence": avg_conf,
            "warning": "Le texte extrait peut contenir des erreurs. Vérifiez les informations importantes.",
        }
    except Exception as e:
        return {
            "available": False,
            "text": "",
            "error": "Échec de l'OCR. Vérifiez que Tesseract est installé sur le système.",
            "detail": str(e),
        }
