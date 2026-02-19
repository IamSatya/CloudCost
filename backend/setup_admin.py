#!/usr/bin/env python3
"""
Setup script to create default admin user for FinOps dashboard
Run this once to initialize the first admin account
"""
import os
import sys
from models import init_db, SessionLocal
from database import create_user, get_user_by_username

def setup_admin():
    # Initialize database tables
    print("Initializing database...")
    init_db()
    print("✓ Database initialized")
    
    # Create admin user
    db = SessionLocal()
    try:
        existing = get_user_by_username(db, "admin")
        if existing:
            print("✓ Admin user already exists")
            return
        
        user = create_user(db, "admin", "admin123")
        if user:
            print(f"✓ Admin user created successfully!")
            print(f"  Username: admin")
            print(f"  Password: admin123")
            print(f"\n  Use these credentials to login to the dashboard")
        else:
            print("✗ Failed to create admin user")
    finally:
        db.close()

if __name__ == "__main__":
    setup_admin()
