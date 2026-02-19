from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from models import get_db
from database import (
    get_user_anomalies,
    acknowledge_anomaly,
)

router = APIRouter(prefix="/anomalies", tags=["anomalies"])


def get_user_id(x_user_id: int = Header(...)):
    """Extract user ID from header"""
    return x_user_id


@router.get("")
def list_anomalies(
    account_id: str = None,
    unacknowledged_only: bool = False,
    user_id: int = Depends(get_user_id),
    db: Session = Depends(get_db)
):
    """Get anomalies for user"""
    anomalies = get_user_anomalies(db, user_id, account_id, unacknowledged_only)
    return [
        {
            "id": a.id,
            "account_id": a.account_id,
            "anomaly_type": a.anomaly_type,
            "severity": a.severity,
            "description": a.description,
            "cost_value": a.cost_value,
            "date_detected": a.date_detected.isoformat() if a.date_detected else None,
            "is_acknowledged": a.is_acknowledged
        }
        for a in anomalies
    ]


@router.post("/{anomaly_id}/acknowledge")
def mark_anomaly_acknowledged(
    anomaly_id: int,
    user_id: int = Depends(get_user_id),
    db: Session = Depends(get_db)
):
    """Mark an anomaly as acknowledged"""
    success = acknowledge_anomaly(db, user_id, anomaly_id)
    if not success:
        raise HTTPException(status_code=404, detail="Anomaly not found")
    return {"message": "Anomaly acknowledged"}
