from sqlalchemy import Column, String, Integer, JSON, DateTime, ForeignKey, create_engine, Float, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship, sessionmaker
from datetime import datetime
import os

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://finops:finops_secure_password_123@localhost:5432/finops_db")

engine = create_engine(DATABASE_URL, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password_hash = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    accounts = relationship("Account", back_populates="user", cascade="all, delete-orphan")
    budgets = relationship("Budget", back_populates="user", cascade="all, delete-orphan")
    anomalies = relationship("CostAnomaly", back_populates="user", cascade="all, delete-orphan")


class Account(Base):
    __tablename__ = "accounts"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    provider = Column(String)  # aws, azure, gcp
    credentials = Column(JSON)  # Store credentials as JSON
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="accounts")


class Budget(Base):
    __tablename__ = "budgets"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    account_id = Column(String, ForeignKey("accounts.id"), index=True)
    name = Column(String)
    limit_amount = Column(Float)  # Budget limit in dollars
    period = Column(String)  # monthly, quarterly, annual
    alert_threshold = Column(Float)  # Alert when spending reaches this % of limit (e.g., 80)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="budgets")


class CostAnomaly(Base):
    __tablename__ = "cost_anomalies"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    account_id = Column(String, ForeignKey("accounts.id"), index=True)
    anomaly_type = Column(String)  # spike, trend, threshold_breach
    severity = Column(String)  # low, medium, high
    description = Column(String)
    cost_value = Column(Float)
    date_detected = Column(DateTime, default=datetime.utcnow)
    is_acknowledged = Column(Boolean, default=False)
    
    user = relationship("User", back_populates="anomalies")


class ServiceCost(Base):
    __tablename__ = "service_costs"
    
    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(String, ForeignKey("accounts.id"), index=True)
    service_name = Column(String)  # EC2, RDS, S3, Lambda, etc.
    date = Column(String)
    cost = Column(Float)
    tags = Column(JSON)  # Tags associated with the resource
    region = Column(String)  # AWS region


def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)


def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
