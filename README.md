# FinOps Dashboard

A comprehensive multi-cloud FinOps dashboard for AWS, Azure, and GCP with enterprise-grade cost management features inspired by OpenCost.

## Features

### Core Capabilities
- **Multi-Cloud Support**: AWS, Azure, GCP with real-time cost analysis
- **Account Management**: Add/manage multiple accounts per cloud provider
- **Cost Analytics**: Daily, weekly, and monthly cost views with 6-month historical tracking
- **User Authentication**: Secure login with argon2 password hashing
- **Session Persistence**: Browser-based session management with localStorage
- **Data Persistence**: PostgreSQL database for users, accounts, budgets, and cost anomalies

### Enterprise Features (OpenCost-Inspired)
- **Budget Management**: Set monthly/quarterly/annual budgets with alert thresholds (NEW)
- **Cost Anomaly Detection**: Track unusual cost patterns and spending spikes (NEW)
- **Account Isolation**: User-based access control with header-based authentication
- **Data Integrity**: Proper foreign key constraints and cascade operations

## Quick Start

### Docker (Recommended)
```bash
docker-compose up -d
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# Login: admin / admin123
```

### Manual Setup
```bash
# Backend
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

## Database Schema

**New Tables (OpenCost Features):**
- `budgets`: Monthly/quarterly/annual spending limits with alert thresholds
- `cost_anomalies`: Detected unusual cost patterns (spike, trend, threshold breach)
- `service_costs`: Service-level cost breakdown (schema prepared)

## API Endpoints

### Budget Management (NEW)
```bash
# Create budget
POST /budgets
{
  "account_id": "123456789",
  "name": "Monthly EC2 Budget",
  "limit_amount": 1000.00,
  "period": "monthly",
  "alert_threshold": 80
}

# List budgets
GET /budgets

# Delete budget
DELETE /budgets/{budget_id}
```

### Cost Anomalies (NEW)
```bash
# List anomalies
GET /anomalies

# Acknowledge anomaly
POST /anomalies/{anomaly_id}/acknowledge
```

**All endpoints require header:** `x-user-id: {user_id}`

## Frontend Components

### New Components (OpenCost-Inspired)
- **BudgetManager.tsx**: Create and manage budgets with visual progress indicators
- **AnomalyAlerts.tsx**: Display cost anomalies with severity levels and acknowledgment

### Dashboard Integration
- Budget section displays spending limits and alert thresholds
- Anomaly alerts show unacknowledged cost anomalies
- Color-coded severity indicators (Low/Medium/High)

## Tech Stack
- **Backend**: FastAPI, SQLAlchemy, PostgreSQL, argon2-cffi
- **Frontend**: React, TypeScript, Vite, Material-UI, Chart.js
- **Infrastructure**: Docker, Docker Compose

## Implementation Status

✅ **Completed:**
- Budget management API & database schema
- Cost anomaly API & database schema
- Frontend BudgetManager component
- Frontend AnomalyAlerts component
- User-isolated data access
- Proper foreign key relationships

🔄 **In Progress:**
- Anomaly detection algorithms
- Service cost breakdown
- Cost forecasting

📋 **Planned:**
- Azure & GCP integrations
- ML-based anomaly detection
- Scheduled reports
- Advanced visualizations

---

## AI Agent Guidance
- See `.github/copilot-instructions.md` for workspace automation and conventions.
- Extend routers in `backend/routers/` for new clouds or features.
- Update models in `backend/models.py` for new database tables.
- Add frontend components in `frontend/src/components/`.
- Update API client in `frontend/src/api/index.ts`.

