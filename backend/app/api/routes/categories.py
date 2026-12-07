from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.entities import CustomCategory
from app.schemas.schemas import CategoryCreate, CategoryOut

router = APIRouter()


@router.get("/categories", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(CustomCategory).order_by(CustomCategory.created_at.desc()).all()


@router.post("/categories", response_model=CategoryOut)
def create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    existing = db.query(CustomCategory).filter(CustomCategory.name.ilike(payload.name.strip())).first()
    if existing:
        raise HTTPException(status_code=400, detail="Une catégorie avec ce nom existe déjà.")
    cat = CustomCategory(name=payload.name.strip(), description=payload.description, status="draft")
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.patch("/categories/{category_id}/status", response_model=CategoryOut)
def update_category_status(category_id: int, status: str, db: Session = Depends(get_db)):
    allowed = {"draft", "training", "ready", "disabled"}
    if status not in allowed:
        raise HTTPException(status_code=400, detail=f"Statut invalide. Valeurs: {', '.join(sorted(allowed))}")
    cat = db.query(CustomCategory).filter(CustomCategory.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Catégorie introuvable.")
    cat.status = status
    db.commit()
    db.refresh(cat)
    return cat


@router.delete("/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    cat = db.query(CustomCategory).filter(CustomCategory.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Catégorie introuvable.")
    db.delete(cat)
    db.commit()
    return {"status": "deleted", "id": category_id}
