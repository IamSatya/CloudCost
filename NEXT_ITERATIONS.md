# Iteration Tasks - FinOps Dashboard Roadmap

**Last Updated**: February 19, 2026

## Completed This Iteration ✅

1. **Budget Management System**
   - Database schema with constraints and relationships
   - CRUD API endpoints with validation
   - Material-UI budget manager component
   - Period-based budgets (monthly/quarterly/annual)
   - Alert threshold configuration (0-100%)

2. **Cost Anomaly Detection System**
   - Database schema for storing anomalies
   - API endpoints for listing and acknowledging anomalies
   - Material-UI anomaly alerts component
   - Severity levels (Low/Medium/High)
   - Anomaly types (Spike/Trend/Threshold Breach)
   - Unacknowledged count tracking

3. **Frontend Integration**
   - BudgetManager component with create/delete operations
   - AnomalyAlerts component with acknowledgment
   - Dashboard integration with responsive layouts
   - API client functions with error handling

4. **Infrastructure & Testing**
   - All containers rebuilt and verified running
   - Endpoints tested and confirmed working
   - User isolation via x-user-id header
   - README updated with comprehensive documentation

---

## Next Iteration Tasks (Ranked by Priority)

### High Priority 🔴

#### 1. Anomaly Detection Algorithm
**Difficulty**: Medium | **Estimate**: 4-6 hours
- Implement cost spike detection (50%+ increase from baseline)
- Calculate 7-day and 30-day rolling averages
- Auto-create CostAnomaly records when thresholds exceeded
- Add service-level spike detection (detect which service caused spike)
- Test with real AWS cost data

**Files to Modify**:
- `backend/services/aws_service.py` - Add detection logic
- `backend/routers/aws.py` - Add `/costs/analyze` endpoint
- `backend/database.py` - Add automatic anomaly creation

#### 2. Service-Level Cost Breakdown
**Difficulty**: Medium | **Estimate**: 3-4 hours
- Parse AWS Cost Explorer API for service codes (EC2, RDS, S3, etc.)
- Store service costs in ServiceCost table
- Create `/costs/{service}` endpoint
- Build pie/doughnut chart for cost distribution by service
- Add service filtering in dashboard

**Files to Create**:
- `frontend/src/components/ServiceBreakdown.tsx` - New chart component

**Files to Modify**:
- `backend/services/aws_service.py` - Parse service data
- `backend/routers/aws.py` - Add service endpoint
- `frontend/src/components/Dashboard.tsx` - Add ServiceBreakdown

#### 3. Budget Alert Notifications
**Difficulty**: Low | **Estimate**: 2-3 hours
- Check budget spending vs limit on cost updates
- Create alert notifications when threshold exceeded
- Display alerts in a toast notification system
- Optional: Email notifications (future phase)
- Visual budget status indicators (on-track/warning/breached)

**Files to Create**:
- `frontend/src/components/BudgetAlerts.tsx` - Alert display component

**Files to Modify**:
- `backend/database.py` - Add `check_budget_status()` function
- `frontend/src/components/BudgetManager.tsx` - Add status badges
- `frontend/src/App.tsx` - Add alert notification system

---

### Medium Priority 🟡

#### 4. Cost Forecasting & Trends
**Difficulty**: High | **Estimate**: 6-8 hours
- Calculate spending trends (daily/weekly/monthly growth rates)
- Forecast next month spending based on current trend
- Linear regression or exponential smoothing algorithms
- Display forecast with confidence intervals
- Add trend visualization component

**Files to Create**:
- `backend/services/forecasting.py` - New forecasting module
- `frontend/src/components/CostForecast.tsx` - Forecast chart

**Files to Modify**:
- `backend/routers/aws.py` - Add `/forecast` endpoint

#### 5. Tag-Based Cost Allocation
**Difficulty**: Medium | **Estimate**: 4-5 hours
- Parse AWS resource tags from Cost Explorer
- Store tags in ServiceCost records
- Create tag filtering UI in dashboard
- Group costs by tag (Environment, Team, Project, etc.)
- Show tag-based cost breakdown

**Files to Create**:
- `frontend/src/components/TagFilter.tsx` - Tag selector component
- `frontend/src/components/TagBreakdown.tsx` - Tag cost chart

**Files to Modify**:
- `backend/services/aws_service.py` - Extract and parse tags
- `backend/models.py` - Add tag indexing for performance

#### 6. Multi-User & Team Management
**Difficulty**: High | **Estimate**: 8-10 hours
- Add team/organization concept
- Invite users to teams
- Role-based access control (Owner/Editor/Viewer)
- Shared account access across team members
- Team-level budgets and anomaly alerts

**Files to Create**:
- `backend/models.py` - Add Team, TeamMember, Role models
- `backend/routers/teams.py` - Team management API
- `frontend/src/components/TeamManager.tsx` - UI for managing teams

---

### Low Priority 🟢

#### 7. Azure & GCP Integration
**Difficulty**: High | **Estimate**: 10-12 hours per provider
- Implement cost extraction for Azure and GCP
- Handle different cost APIs (Azure Cost Management, GCP Billing)
- Normalize costs to common format
- Support anomalies and budgets for all providers
- Unified multi-cloud dashboard

**Files to Create**:
- `backend/services/azure_service.py` - Azure cost service
- `backend/services/gcp_service.py` - GCP cost service

#### 8. Scheduled Reports & Exports
**Difficulty**: Medium | **Estimate**: 4-5 hours
- Create daily/weekly/monthly cost reports
- Export as PDF/CSV
- Email reports to users
- Report schedule configuration in UI
- Historical report archive

**Files to Create**:
- `backend/services/reporting.py` - Report generation
- `backend/routers/reports.py` - Report API

#### 9. Advanced Visualizations
**Difficulty**: Medium | **Estimate**: 3-4 hours
- Stacked area chart for cost trends over time
- Heatmap for cost distribution (time × service)
- Cost vs budget comparison chart
- Waterfall chart for cost changes
- Interactive drill-down capabilities

**Files to Create**:
- `frontend/src/components/AdvancedCharts.tsx` - Custom chart components

#### 10. Webhook & External Integrations
**Difficulty**: Medium | **Estimate**: 3-4 hours
- Trigger webhooks on budget breaches
- Send to Slack/PagerDuty/Teams
- Support for custom webhook payloads
- Webhook delivery history and retry logic
- Integration with cost management tools

**Files to Create**:
- `backend/models.py` - Add Webhook model
- `backend/services/webhooks.py` - Webhook service
- `backend/routers/webhooks.py` - Webhook management API

---

## Backlog (Future Phases)

- [ ] ML-based anomaly detection (Statistical models, LSTM)
- [ ] Reserved Instance (RI) optimization recommendations
- [ ] Commitment discount analysis and tracking
- [ ] Kubernetes cost tracking with OpenCost integration
- [ ] Cost allocation across business units
- [ ] Chargeback models and reports
- [ ] Mobile app (React Native)
- [ ] GraphQL API
- [ ] Real-time cost streaming
- [ ] Compliance reporting (SOX, HIPAA)

---

## Iteration Recommendations

### Week 1 Focus (High Priority)
1. Anomaly Detection Algorithm
2. Service-Level Cost Breakdown
3. Budget Alert Notifications

**Expected Outcome**: Enterprise-ready cost monitoring with real anomaly detection and service-level insights.

### Week 2 Focus (Medium Priority)
1. Cost Forecasting & Trends
2. Tag-Based Cost Allocation
3. Multi-User & Team Management

**Expected Outcome**: Advanced analytics and collaboration features.

### Week 3+ Focus (Lower Priority)
1. Azure & GCP Integration
2. Scheduled Reports & Exports
3. Advanced Visualizations
4. Webhook Integrations

**Expected Outcome**: Multi-cloud support and external integrations.

---

## Testing Checklist for Next Iterations

- [ ] Unit tests for new database functions
- [ ] Integration tests for API endpoints
- [ ] Component tests for new React components
- [ ] End-to-end tests with Docker containers
- [ ] Performance tests (response times, large datasets)
- [ ] Security tests (authorization, data isolation)
- [ ] UI/UX testing on multiple browsers
- [ ] Mobile responsiveness testing

---

## Notes for Development

1. **Database Migrations**: Use Alembic for schema version control (future)
2. **Testing Framework**: Consider pytest for backend, Vitest for frontend
3. **Documentation**: Keep API docs updated with OpenAPI/Swagger
4. **Performance**: Add database query optimization as needed
5. **Security**: Regular audits of user isolation and data access
6. **Monitoring**: Add logging and metrics collection
7. **CI/CD**: Set up GitHub Actions for automated testing

---

## Dependency Management

**New Dependencies to Consider**:
- `python-dateutil` - Date calculations for anomaly detection
- `numpy/scipy` - ML algorithms and statistical functions
- `celery` - Async tasks for report generation
- `sendgrid` - Email sending for reports
- `requests` - Webhook delivery
- `alembic` - Database migrations
- `pytest` - Backend testing
- `vitest` - Frontend testing

---

## Success Criteria for Full OpenCost Parity

- [x] Multi-cloud cost aggregation (AWS ready)
- [ ] Budget management and alerts
- [ ] Anomaly detection and alerting
- [ ] Service-level cost breakdown
- [ ] Cost forecasting
- [ ] Tag-based cost allocation
- [ ] User/team management
- [ ] Custom reports and exports
- [ ] Webhook integrations
- [ ] ML-powered insights

**Current Status**: 30% complete (budget + anomaly schema done, algorithm pending)
