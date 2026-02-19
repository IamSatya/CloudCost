from passlib.context import CryptContext
from sqlalchemy.orm import Session
from models import User, Account, Budget, CostAnomaly
from datetime import datetime, timedelta

# Use argon2 instead of bcrypt to avoid version compatibility issues
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_user(db: Session, username: str, password: str):
    """Create a new user"""
    existing = db.query(User).filter(User.username == username).first()
    if existing:
        return None
    user = User(username=username, password_hash=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, username: str, password: str):
    """Authenticate user"""
    user = db.query(User).filter(User.username == username).first()
    if not user or not verify_password(password, user.password_hash):
        return None
    return user


def get_user_by_username(db: Session, username: str):
    """Get user by username"""
    return db.query(User).filter(User.username == username).first()


def add_account(db: Session, user_id: int, account_id: str, name: str, provider: str, credentials: dict):
    """Add account for user"""
    existing = db.query(Account).filter(Account.id == account_id, Account.user_id == user_id).first()
    if existing:
        return False
    account = Account(id=account_id, name=name, provider=provider, credentials=credentials, user_id=user_id)
    db.add(account)
    db.commit()
    db.refresh(account)
    return True


def get_user_accounts(db: Session, user_id: int, provider: str = None):
    """Get all accounts for a user, optionally filtered by provider"""
    query = db.query(Account).filter(Account.user_id == user_id)
    if provider:
        query = query.filter(Account.provider == provider)
    return query.all()


def delete_account(db: Session, user_id: int, account_id: str):
    """Delete account"""
    account = db.query(Account).filter(Account.id == account_id, Account.user_id == user_id).first()
    if not account:
        return False
    db.delete(account)
    db.commit()
    return True


# Budget Management Functions
def create_budget(db: Session, user_id: int, account_id: str, name: str, limit_amount: float, period: str, alert_threshold: float):
    """Create a new budget"""
    budget = Budget(
        user_id=user_id,
        account_id=account_id,
        name=name,
        limit_amount=limit_amount,
        period=period,
        alert_threshold=alert_threshold
    )
    db.add(budget)
    db.commit()
    db.refresh(budget)
    return budget


def get_user_budgets(db: Session, user_id: int, account_id: str = None):
    """Get budgets for user, optionally filtered by account"""
    query = db.query(Budget).filter(Budget.user_id == user_id)
    if account_id:
        query = query.filter(Budget.account_id == account_id)
    return query.all()


def delete_budget(db: Session, user_id: int, budget_id: int):
    """Delete budget"""
    budget = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == user_id).first()
    if not budget:
        return False
    db.delete(budget)
    db.commit()
    return True


# Anomaly Detection Functions
def create_anomaly(db: Session, user_id: int, account_id: str, anomaly_type: str, severity: str, description: str, cost_value: float):
    """Create a cost anomaly record"""
    anomaly = CostAnomaly(
        user_id=user_id,
        account_id=account_id,
        anomaly_type=anomaly_type,
        severity=severity,
        description=description,
        cost_value=cost_value
    )
    db.add(anomaly)
    db.commit()
    db.refresh(anomaly)
    return anomaly


def get_user_anomalies(db: Session, user_id: int, account_id: str = None, unacknowledged_only: bool = False):
    """Get anomalies for user, optionally filtered by account"""
    query = db.query(CostAnomaly).filter(CostAnomaly.user_id == user_id)
    if account_id:
        query = query.filter(CostAnomaly.account_id == account_id)
    if unacknowledged_only:
        query = query.filter(CostAnomaly.is_acknowledged == False)
    return query.order_by(CostAnomaly.date_detected.desc()).all()


def acknowledge_anomaly(db: Session, user_id: int, anomaly_id: int):
    """Mark anomaly as acknowledged"""
    anomaly = db.query(CostAnomaly).filter(CostAnomaly.id == anomaly_id, CostAnomaly.user_id == user_id).first()
    if not anomaly:
        return False
    anomaly.is_acknowledged = True
    db.commit()
    return True

