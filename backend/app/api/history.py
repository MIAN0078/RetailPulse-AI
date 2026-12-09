
from fastapi import APIRouter, Query
from app.services.history_service import get_prediction_history

router = APIRouter(prefix="/api/v1/history", tags=["History"])

@router.get("/")
def history(limit: int = Query(default=100, ge=1, le=500)):
    records = get_prediction_history(limit)
    return {
        "total": len(records),
        "records": records
    }
