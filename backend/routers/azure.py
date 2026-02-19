from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List

router = APIRouter()

# In-memory storage for Azure accounts and costs
azure_accounts = []
azure_costs = {}

class Account(BaseModel):
    id: str
    name: str
    credentials: dict

@router.get("/accounts")
def list_accounts():
    return azure_accounts

@router.post("/accounts")
def add_account(account: Account):
    if any(a['id'] == account.id for a in azure_accounts):
        raise HTTPException(status_code=400, detail="Account already exists")
    azure_accounts.append(account.dict())
    # Simulate cost data for this account
    azure_costs[account.id] = {
        'daily': [{"date": "2026-02-18", "amount": 12.0, "currency": "USD"}],
        'weekly': [{"date": "2026-W08", "amount": 84.0, "currency": "USD"}],
        'monthly': [{"date": "2026-02", "amount": 360.0, "currency": "USD"}]
    }
    return {"status": "added"}

@router.get("/costs")
def get_azure_costs(account_id: str, period: str = "daily"):
    if account_id not in azure_costs:
        raise HTTPException(status_code=404, detail="Account not found")
    if period not in azure_costs[account_id]:
        raise HTTPException(status_code=400, detail="Invalid period")
    return {
        "account_id": account_id,
        "period": period,
        "costs": azure_costs[account_id][period]
    }
