import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Layout updated: 2026-02-19 - chart now 8 columns with fixed height
import { Box, Grid, Card, CardContent, Typography, FormControl, InputLabel, Select, MenuItem, Button, Dialog, DialogContent, DialogTitle, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Alert, Menu } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AccountManager from './AccountManager';
import { BudgetManager } from './BudgetManager';
import { AnomalyAlerts } from './AnomalyAlerts';
import { ServiceBreakdown } from './ServiceBreakdown';
import { fetchAccounts, fetchCosts } from '../api';


type Provider = 'aws' | 'azure' | 'gcp';
interface Account { id: string; name: string; credentials: Record<string, any>; }
interface User { username: string; user_id: number; }


const Dashboard: React.FC<{ user: User; onLogout?: () => void }> = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const [provider, setProvider] = useState<Provider>('aws');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState<string>('');
  const [costs, setCosts] = useState<any>({ daily: [], weekly: [], monthly: [], error: null });
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [historyAnchorEl, setHistoryAnchorEl] = useState<null | HTMLElement>(null);
  const [manageAnchorEl, setManageAnchorEl] = useState<null | HTMLElement>(null);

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

  return (
    <Box sx={{ width: '100%', bgcolor: 'background.default', color: 'text.primary', minHeight: '100vh', p: 3 }}>
      {/* Header Section with Title, Selectors, and Manage Button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>FinOps Dashboard</Typography>
          {/* Page Navigation */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              variant="contained" 
              onClick={() => navigate('/')}
              size="small"
            >
              Home
            </Button>
            <Button 
              variant="outlined" 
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
        
        {/* Inline Selectors */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <FormControl sx={{ minWidth: 140 }}>
            <InputLabel>Cloud Provider</InputLabel>
            <Select value={provider} label="Cloud Provider" onChange={e => setProvider(e.target.value as Provider)} size="small">
              <MenuItem value="aws">AWS</MenuItem>
              <MenuItem value="azure">Azure</MenuItem>
              <MenuItem value="gcp">GCP</MenuItem>
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: 200 }} disabled={accounts.length === 0}>
            <InputLabel>Account</InputLabel>
            <Select value={accountId} label="Account" onChange={e => handleAccountChange(e.target.value)} size="small">
              {accounts.map(acc => (
                <MenuItem key={acc.id} value={acc.id}>
                  {acc.name} ({acc.id})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Logout Button */}
        <Box sx={{ display: 'flex', gap: 1 }}>
          {onLogout && <Button variant="outlined" color="error" onClick={onLogout} size="small">Logout</Button>}
        </Box>
      </Box>

      {/* Error Alert if any */}
      {costs.error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Error loading costs: {costs.error}
        </Alert>
      )}

      {/* Quick Cost Summary - Daily Page Only */}
      {accountId && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {/* Last Day Cost */}
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: '#e3f2fd', color: 'text.primary', boxShadow: 2, border: '1px solid #90caf9' }}>
              <CardContent>
                <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600 }}>Last Day Cost</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mt: 1, color: '#1976d2' }}>
                  {costs.daily && costs.daily.length > 0 
                    ? `${(costs.daily[costs.daily.length - 1]?.amount || 0).toFixed(2)}` 
                    : '0.00'} {currency}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          {/* Last Week Total Cost */}
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: '#f3e5f5', color: 'text.primary', boxShadow: 2, border: '1px solid #ce93d8' }}>
              <CardContent>
                <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600 }}>Last Week Total Cost</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mt: 1, color: '#7b1fa2' }}>
                  {costs.weekly && costs.weekly.length > 0 
                    ? `${costs.weekly.reduce((sum: number, c: any) => sum + (c?.amount || 0), 0).toFixed(2)}` 
                    : '0.00'} {currency}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          {/* Last Month Total Cost */}
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: '#e8f5e9', color: 'text.primary', boxShadow: 2, border: '1px solid #81c784' }}>
              <CardContent>
                <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600 }}>Last Month Total Cost</Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mt: 1, color: '#388e3c' }}>
                  {costs.monthly && costs.monthly.length > 0 
                    ? `${costs.monthly.reduce((sum: number, c: any) => sum + (c?.amount || 0), 0).toFixed(2)}` 
                    : '0.00'} {currency}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Budget Management */}
      {accountId && (
        <BudgetManager userId={user.user_id} accountId={accountId} />
      )}

      {/* Service-Level Cost Breakdown */}
      {accountId && (
        <ServiceBreakdown userId={user.user_id} accountId={accountId} />
      )}

      {/* Cost Anomalies */}
      {accountId && (
        <AnomalyAlerts userId={user.user_id} accountId={accountId} />
      )}

      {/* Period-Specific Detailed View */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Daily Cost Breakdown
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Cost per day
                </Typography>
              </Box>
              {costs.daily.length > 0 ? (
                <TableContainer sx={{ maxHeight: 400, overflow: 'auto' }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'action.hover' }}>
                        <TableCell>Date</TableCell>
                        <TableCell align="right">Cost ({currency})</TableCell>
                        <TableCell align="right">% of Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {costs.daily.map((item: any, idx: number) => {
                        const total = costs.daily.reduce((sum: number, c: any) => sum + c.amount, 0);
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
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>{costs.daily.reduce((sum: number, c: any) => sum + c.amount, 0).toFixed(2)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>100.0%</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Alert severity="info">No daily cost data available for this account</Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Account Management Dialog */}
      <Dialog open={accountDialogOpen} onClose={() => setAccountDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ m: 0, p: 2, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
          Account Management
          <IconButton
            aria-label="close"
            onClick={() => setAccountDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8, color: 'inherit' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ mt: 2 }}>
          <AccountManager userId={user.user_id} onSelect={() => {}} />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default Dashboard;
