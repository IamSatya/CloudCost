from pydantic import BaseModel
from typing import List

class CostEntry(BaseModel):
    date: str
    amount: float
    currency: str

class CostData(BaseModel):
    account_id: str
    period: str  # daily, weekly, monthly
    costs: List[CostEntry]
