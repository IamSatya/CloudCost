from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List

router = APIRouter()

# In-memory storage for GCP accounts and costs
gcp_accounts = []
gcp_costs = {}

class Account(BaseModel):
    id: str
    name: str
    credentials: dict

from services import gcp_service
@router.get("/accounts")
def list_accounts():
    return gcp_accounts

@router.post("/accounts")
def add_account(account: Account):
    if any(a['id'] == account.id for a in gcp_accounts):
        raise HTTPException(status_code=400, detail="Account already exists")
    gcp_accounts.append(account.dict())
    # Simulate cost data for this account
    gcp_costs[account.id] = {
        'daily': [{"date": "2026-02-18", "amount": 8.0, "currency": "USD"}],
        'weekly': [{"date": "2026-W08", "amount": 56.0, "currency": "USD"}],
        'monthly': [{"date": "2026-02", "amount": 240.0, "currency": "USD"}]
    }
    return {"status": "added"}

@router.get("/costs")
def get_gcp_costs(account_id: str, period: str = "daily"):
    if account_id not in gcp_costs:
        raise HTTPException(status_code=404, detail="Account not found")
    if period not in gcp_costs[account_id]:
        raise HTTPException(status_code=400, detail="Invalid period")
    return {
        "account_id": account_id,
        "period": period,
        "costs": gcp_costs[account_id][period]
    }
