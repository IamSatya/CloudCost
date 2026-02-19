from fastapi import FastAPI, HTTPException, Depends
from fastapi import Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from routers import aws, azure, gcp, budgets, anomalies
from models import init_db, get_db
from database import authenticate_user, create_user, get_user_by_username
from sqlalchemy.orm import Session

app = FastAPI(title="FinOps Dashboard API")

# Initialize database
init_db()

# Login request model
class LoginRequest(BaseModel):
    username: str
    password: str

class RegisterRequest(BaseModel):
    username: str
    password: str

@app.post("/login")
async def login(data: LoginRequest, db: Session = Depends(get_db)):
    """Login user with username and password"""
    user = authenticate_user(db, data.username, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return {"success": True, "username": data.username, "user_id": user.id}

@app.post("/register")
async def register(data: RegisterRequest, db: Session = Depends(get_db)):
    """Register new user"""
    existing = get_user_by_username(db, data.username)
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    user = create_user(db, data.username, data.password)
    if not user:
        raise HTTPException(status_code=400, detail="Failed to create user")
    return {"success": True, "username": data.username, "user_id": user.id}

# Enable CORS for all origins (for development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(aws.router, prefix="/aws", tags=["AWS"])
app.include_router(azure.router, prefix="/azure", tags=["Azure"])
app.include_router(gcp.router, prefix="/gcp", tags=["GCP"])
app.include_router(budgets.router)
app.include_router(anomalies.router)

@app.get("/")
def root():
    return {"message": "FinOps Dashboard API is running"}