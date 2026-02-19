from fastapi import APIRouter, HTTPException, Query, Depends, Header
from pydantic import BaseModel
from typing import List
from services import aws_service
from models import get_db
from sqlalchemy.orm import Session

router = APIRouter()


class Account(BaseModel):
    id: str
    name: str
    credentials: dict

def get_user_id(x_user_id: int = Header(...)) -> int:
    """Extract user_id from request header"""
    return x_user_id

@router.get("/accounts")
def list_accounts(user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    return aws_service.list_accounts(db, user_id)

@router.post("/accounts")
def add_account(account: Account, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    ok = aws_service.add_account(db, user_id, account.dict())
    if not ok:
        raise HTTPException(status_code=400, detail="Account already exists")
    return {"status": "added"}

@router.get("/costs")
def get_aws_costs(account_id: str, period: str = "daily", start_date: str = None, end_date: str = None, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    costs = aws_service.get_costs(db, user_id, account_id, period, start_date, end_date)
    if isinstance(costs, list) and costs and "error" in costs[0]:
        raise HTTPException(status_code=400, detail=costs[0]["error"])
    return {
        "account_id": account_id,
        "period": period,
        "costs": costs
    }

@router.get("/services")
def get_service_costs(account_id: str, start_date: str = None, end_date: str = None, user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    """Get service-level cost breakdown"""
    service_costs = aws_service.get_service_costs(db, user_id, account_id, start_date, end_date)
    if not service_costs:
        raise HTTPException(status_code=404, detail="Account not found")
    return service_costs

@router.delete("/accounts")
def delete_account(account_id: str = Query(...), user_id: int = Depends(get_user_id), db: Session = Depends(get_db)):
    ok = aws_service.delete_account(db, user_id, account_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Account not found")
    return {"status": "deleted"}
