from fastapi import APIRouter
from app.services.description.describer import get_info, _KB

router = APIRouter()


@router.get("/knowledge/{label}")
def knowledge_label(label: str):
    return get_info(label)


@router.get("/knowledge")
def knowledge_list():
    return {"count": len(_KB), "items": [{"label": k, **v} for k, v in sorted(_KB.items())]}
