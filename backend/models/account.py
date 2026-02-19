from pydantic import BaseModel

class Account(BaseModel):
    id: str
    name: str
    provider: str  # aws, azure, gcp
    credentials: dict
