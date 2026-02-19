import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Grid, Card, CardContent, Typography, FormControl, InputLabel, Select, MenuItem, Button, Alert, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Menu } from '@mui/material';
import AccountManager from './AccountManager';
import { BudgetManager } from './BudgetManager';
import { AnomalyAlerts } from './AnomalyAlerts';
import { ServiceBreakdown } from './ServiceBreakdown';
import { fetchAccounts, fetchCosts } from '../api';

type Provider = 'aws' | 'azure' | 'gcp';
interface Account { id: string; name: string; credentials: Record<string, any>; }
interface User { username: string; user_id: number; }

const HistoryPage: React.FC<{ user: User; onLogout?: () => void }> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const { period } = useParams<{ period?: string }>();

  const [provider, setProvider] = useState<Provider>('aws');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState<string>('');
  const [costs, setCosts] = useState<any>({ daily: [], weekly: [], monthly: [], error: null });
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [historyAnchorEl, setHistoryAnchorEl] = useState<null | HTMLElement>(null);
  const [manageAnchorEl, setManageAnchorEl] = useState<null | HTMLElement>(null);

  // Validate period from URL
  const currentPeriod = (period === 'weekly' || period === 'monthly') ? period : 'weekly';

  useEffect(() => {
    fetchAccounts(provider, user.user_id).then(setAccounts);
  }, [provider, user.user_id]);

  useEffect(() => {
    if (accounts.length > 0) {
      setAccountId(accounts[0].id);
    } else {
      setAccountId('');
    }
  }, [accounts]);

  useEffect(() => {
    if (provider && accountId) {
      // Fetch data for current month (from 1st of current month to today)
      const today = new Date();
      const startDate = new Date(today.getFullYear(), today.getMonth(), 1);

      const endDate = new Date(today);
      endDate.setDate(endDate.getDate() + 1); // Include today

      const startStr = startDate.toISOString().split('T')[0];
      const endStr = endDate.toISOString().split('T')[0];

      Promise.all([
        fetchCosts(provider, accountId, 'daily', user.user_id, startStr, endStr),
        fetchCosts(provider, accountId, 'weekly', user.user_id, startStr, endStr),
        fetchCosts(provider, accountId, 'monthly', user.user_id, startStr, endStr),
      ]).then(([daily, weekly, monthly]) => {
        setCosts({
          daily: daily.costs || [],
          weekly: weekly.costs || [],
          monthly: monthly.costs || [],
          error: daily.error || weekly.error || monthly.error || null,
        });
      });
    } else {
      setCosts({ daily: [], weekly: [], monthly: [], error: null });
    }
  }, [provider, accountId, user.user_id]);

  const handleAccountChange = (newAccountId: string) => {
    setAccountId(newAccountId);
  };

  const currency = costs.monthly[0]?.currency || 'USD';
  const pageTitle = currentPeriod === 'weekly' ? 'Weekly' : 'Monthly';
  const costData = costs[currentPeriod];

  return (
    <Box sx={{ width: '100%', bgcolor: 'background.default', color: 'text.primary', minHeight: '100vh', p: 3 }}>
      {/* Header Section with Title, Selectors, and Navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>FinOps Dashboard</Typography>
          {/* Page Navigation */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              variant="outlined" 
              onClick={() => navigate('/')}
              size="small"
            >
              Home
            </Button>
            <Button 
              variant="contained" 
              onClick={(e) => setHistoryAnchorEl(e.currentTarget)}
              size="small"
            >
              History ▼
            </Button>
            <Menu
              anchorEl={historyAnchorEl}
              open={Boolean(historyAnchorEl)}
              onClose={() => setHistoryAnchorEl(null)}
            >
              <MenuItem onClick={() => { navigate('/history/weekly'); setHistoryAnchorEl(null); }}>Weekly Report</MenuItem>
              <MenuItem onClick={() => { navigate('/history/monthly'); setHistoryAnchorEl(null); }}>Monthly Report</MenuItem>
            </Menu>
            <Button 
              variant="outlined" 
              onClick={(e) => setManageAnchorEl(e.currentTarget)}
              size="small"
            >
              Manage ▼
            </Button>
            <Menu
              anchorEl={manageAnchorEl}
              open={Boolean(manageAnchorEl)}
              onClose={() => setManageAnchorEl(null)}
            >
              <MenuItem onClick={() => { setAccountDialogOpen(true); setManageAnchorEl(null); }}>Add Account</MenuItem>
              <MenuItem onClick={() => { setAccountDialogOpen(true); setManageAnchorEl(null); }}>Delete Account</MenuItem>
              <MenuItem onClick={() => { setAccountDialogOpen(true); setManageAnchorEl(null); }}>Modify Account</MenuItem>
            </Menu>
          </Box>
        </Box>

        {/* Right side: Logout */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
          {onLogout && (
            <Button variant="outlined" size="small" color="error" onClick={onLogout}>
              Logout
            </Button>
          )}
        </Box>
      </Box>

      {/* Provider and Account Selection */}
      {accountDialogOpen && (
        <AccountManager
          userId={user.user_id}
          onSelect={(selectedProvider, selectedAccountId) => {
            setProvider(selectedProvider);
            setAccountId(selectedAccountId);
            setAccountDialogOpen(false);
          }}
        />
      )}

      {/* Quick Stats: Provider, Account, Time Range */}
      {accountId && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Provider</InputLabel>
              <Select value={provider} onChange={(e) => setProvider(e.target.value as Provider)} label="Provider">
                <MenuItem value="aws">AWS</MenuItem>
                <MenuItem value="azure">Azure</MenuItem>
                <MenuItem value="gcp">GCP</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Account</InputLabel>
              <Select value={accountId} onChange={(e) => handleAccountChange(e.target.value)} label="Account">
                {accounts.map((acc) => (
                  <MenuItem key={acc.id} value={acc.id}>{acc.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center' }}>
              Current View: <strong>{pageTitle}</strong>
            </Typography>
          </Grid>
        </Grid>
      )}

      {/* Cost Summary Cards */}
      {accountId && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: '#e3f2fd', color: 'text.primary', boxShadow: 2, border: '1px solid #90caf9' }}>
              <CardContent>
                <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600 }}>Latest {pageTitle} Cost</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mt: 1, color: '#1976d2' }}>
                  {costData && costData.length > 0 
                    ? `${(costData[costData.length - 1]?.amount || 0).toFixed(2)}` 
                    : '0.00'} {currency}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: '#f3e5f5', color: 'text.primary', boxShadow: 2, border: '1px solid #ce93d8' }}>
              <CardContent>
                <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600 }}>{pageTitle} Average</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mt: 1, color: '#7b1fa2' }}>
                  {costData && costData.length > 0 
                    ? `${(costData.reduce((sum: number, c: any) => sum + c.amount, 0) / costData.length).toFixed(2)}` 
                    : '0.00'} {currency}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: '#e8f5e9', color: 'text.primary', boxShadow: 2, border: '1px solid #81c784' }}>
              <CardContent>
                <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600 }}>{pageTitle} Total</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mt: 1, color: '#388e3c' }}>
                  {costData && costData.length > 0 
                    ? `${costData.reduce((sum: number, c: any) => sum + c.amount, 0).toFixed(2)}` 
                    : '0.00'} {currency}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Cost Breakdown Table */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {pageTitle} Cost Breakdown
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Cost per {currentPeriod === 'weekly' ? 'week' : 'month'}
                </Typography>
              </Box>
              {costData.length > 0 ? (
                <TableContainer sx={{ maxHeight: 400, overflow: 'auto' }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'action.hover' }}>
                        <TableCell>{currentPeriod === 'weekly' ? 'Week' : 'Month'}</TableCell>
                        <TableCell align="right">Cost ({currency})</TableCell>
                        <TableCell align="right">% of Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {costData.map((item: any, idx: number) => {
                        const total = costData.reduce((sum: number, c: any) => sum + c.amount, 0);
                        return (
                          <TableRow key={idx} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                            <TableCell>{item.date}</TableCell>
                            <TableCell align="right">{item.amount.toFixed(2)}</TableCell>
                            <TableCell align="right">
                              {total > 0 ? ((item.amount / total) * 100).toFixed(1) : 0}%
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      <TableRow sx={{ bgcolor: 'action.selected', fontWeight: 'bold' }}>
                        <TableCell sx={{ fontWeight: 'bold' }}>TOTAL</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>{costData.reduce((sum: number, c: any) => sum + c.amount, 0).toFixed(2)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>100.0%</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Alert severity="info">No {currentPeriod} cost data available for this account</Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Budget Management */}
      <Box sx={{ mb: 3 }}>
        <BudgetManager accountId={accountId} userId={user.user_id} />
      </Box>

      {/* Service Breakdown */}
      <Box sx={{ mb: 3 }}>
        <ServiceBreakdown accountId={accountId} userId={user.user_id} />
      </Box>

      {/* Anomaly Alerts */}
      <Box sx={{ mb: 3 }}>
        <AnomalyAlerts accountId={accountId} userId={user.user_id} />
      </Box>
    </Box>
  );
};

export default HistoryPage;
