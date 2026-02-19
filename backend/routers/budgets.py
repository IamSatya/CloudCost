from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from models import get_db
from database import (
    get_user_budgets, 
    create_budget, 
    delete_budget,
)

router = APIRouter(prefix="/budgets", tags=["budgets"])


def get_user_id(x_user_id: int = Header(...)):
    """Extract user ID from header"""
    return x_user_id


@router.get("")
def list_budgets(
    account_id: str = None,
    user_id: int = Depends(get_user_id),
    db: Session = Depends(get_db)
):
    """Get all budgets for user"""
    budgets = get_user_budgets(db, user_id, account_id)
    return [
        {
            "id": b.id,
            "account_id": b.account_id,
            "name": b.name,
            "limit_amount": b.limit_amount,
            "period": b.period,
            "alert_threshold": b.alert_threshold,
            "created_at": b.created_at.isoformat() if b.created_at else None,
            "updated_at": b.updated_at.isoformat() if b.updated_at else None
        }
        for b in budgets
    ]


@router.post("")
def create_new_budget(
    budget_data: dict,
    user_id: int = Depends(get_user_id),
    db: Session = Depends(get_db)
):
    """Create a new budget"""
    required_fields = ["account_id", "name", "limit_amount", "period", "alert_threshold"]
    if not all(field in budget_data for field in required_fields):
        raise HTTPException(status_code=400, detail="Missing required fields")
    
    if budget_data["period"] not in ["monthly", "quarterly", "annual"]:
        raise HTTPException(status_code=400, detail="Invalid period")
    
    if not (0 < budget_data["alert_threshold"] <= 100):
        raise HTTPException(status_code=400, detail="Alert threshold must be between 0 and 100")
    
    budget = create_budget(
        db,
        user_id,
        budget_data["account_id"],
        budget_data["name"],
        budget_data["limit_amount"],
        budget_data["period"],
        budget_data["alert_threshold"]
    )
    
    return {
        "id": budget.id,
        "account_id": budget.account_id,
        "name": budget.name,
        "limit_amount": budget.limit_amount,
        "period": budget.period,
        "alert_threshold": budget.alert_threshold,
        "created_at": budget.created_at.isoformat() if budget.created_at else None
    }


@router.delete("/{budget_id}")
def remove_budget(
    budget_id: int,
    user_id: int = Depends(get_user_id),
    db: Session = Depends(get_db)
):
    """Delete a budget"""
    success = delete_budget(db, user_id, budget_id)
    if not success:
        raise HTTPException(status_code=404, detail="Budget not found")
    return {"message": "Budget deleted"}
