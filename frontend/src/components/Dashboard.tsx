import React, { useState, useEffect } from 'react';
// Layout updated: 2026-02-19 - chart now 8 columns with fixed height
import { Box, Grid, Card, CardContent, Typography, Avatar, useTheme, Divider, FormControl, InputLabel, Select, MenuItem, Button, Dialog, DialogContent, DialogTitle, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Alert } from '@mui/material';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import CloseIcon from '@mui/icons-material/Close';
import AccountManager from './AccountManager';
import { BudgetManager } from './BudgetManager';
import { AnomalyAlerts } from './AnomalyAlerts';
import { ServiceBreakdown } from './ServiceBreakdown';
import { fetchAccounts, fetchCosts } from '../api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);



type Provider = 'aws' | 'azure' | 'gcp';
interface Account { id: string; name: string; credentials: Record<string, any>; }
interface User { username: string; user_id: number; }


const Dashboard: React.FC<{ user: User; onLogout?: () => void }> = ({ user, onLogout }) => {
  const theme = useTheme();

  const [provider, setProvider] = useState<Provider>('aws');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState<string>('');
  const [accountName, setAccountName] = useState<string>('');
  const [costs, setCosts] = useState<any>({ daily: [], weekly: [], monthly: [], error: null });
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [costPeriod, setCostPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [monthOffset, setMonthOffset] = useState<number>(0);

  useEffect(() => {
    fetchAccounts(provider, user.user_id).then(setAccounts);
  }, [provider, user.user_id]);

  useEffect(() => {
    if (accounts.length > 0) {
      setAccountId(accounts[0].id);
      setAccountName(accounts[0].name);
    } else {
      setAccountId('');
      setAccountName('');
    }
  }, [accounts]);

  useEffect(() => {
    if (provider && accountId) {
      // Calculate date range based on monthOffset
      const today = new Date();
      let startDate = new Date(today);
      
      if (monthOffset === 0) {
        // Current month: from 1st of current month to today
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      } else {
        // N months ago: from 1st of that month to last day of that month or today if current month
        startDate = new Date(today.getFullYear(), today.getMonth() - monthOffset, 1);
      }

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
  }, [provider, accountId, monthOffset, user.user_id]);

  const handleAccountChange = (newAccountId: string) => {
    setAccountId(newAccountId);
    const selected = accounts.find(acc => acc.id === newAccountId);
    if (selected) setAccountName(selected.name);
  };

  const currency = costs.monthly[0]?.currency || 'USD';

  return (
    <Box sx={{ width: '100%', bgcolor: 'background.default', color: 'text.primary', minHeight: '100vh', p: 3 }}>
      {/* Header Section with Title and Manage Button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>FinOps Dashboard</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" onClick={() => setAccountDialogOpen(true)}>
            + Manage Accounts
          </Button>
          {onLogout && <Button variant="outlined" color="error" onClick={onLogout}>Logout</Button>}
        </Box>
      </Box>

      {/* Global Provider/Account Selector - Enhanced */}
      <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', mb: 3, boxShadow: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>Select Provider & Account</Typography>
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center' }}>
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel>Cloud Provider</InputLabel>
              <Select value={provider} label="Cloud Provider" onChange={e => setProvider(e.target.value as Provider)}>
                <MenuItem value="aws">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>AWS</Box>
                </MenuItem>
                <MenuItem value="azure">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>Azure</Box>
                </MenuItem>
                <MenuItem value="gcp">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>GCP</Box>
                </MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 250 }} disabled={accounts.length === 0}>
              <InputLabel>Account</InputLabel>
              <Select value={accountId} label="Account" onChange={e => handleAccountChange(e.target.value)}>
                {accounts.map(acc => (
                  <MenuItem key={acc.id} value={acc.id}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{acc.name}</Typography>
                      <Typography variant="caption" color="textSecondary">{acc.id}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 140 }}>
              <InputLabel>View Period</InputLabel>
              <Select value={costPeriod} label="View Period" onChange={e => setCostPeriod(e.target.value as 'daily' | 'weekly' | 'monthly')}>
                <MenuItem value="daily">Daily</MenuItem>
                <MenuItem value="weekly">Weekly</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Last N Months</InputLabel>
              <Select value={monthOffset.toString()} label="Last N Months" onChange={e => setMonthOffset(parseInt(e.target.value))}>
                <MenuItem value="0">Current Month</MenuItem>
                <MenuItem value="1">Last 1 Month</MenuItem>
                <MenuItem value="2">Last 2 Months</MenuItem>
                <MenuItem value="3">Last 3 Months</MenuItem>
                <MenuItem value="6">Last 6 Months</MenuItem>
              </Select>
            </FormControl>
            {accounts.length === 0 && (
              <Typography variant="body2" color="warning.main" sx={{ fontStyle: 'italic' }}>
                No accounts added yet. Click "Manage Accounts" to add one.
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Error Alert if any */}
      {costs.error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Error loading costs: {costs.error}
        </Alert>
      )}

      {/* Cost Summary - Prominent Display */}
      {accountId && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: 'primary.light', color: 'primary.contrastText', boxShadow: 3 }}>
              <CardContent>
                <Typography variant="subtitle2">Total Cost ({costPeriod === 'daily' ? 'Daily' : costPeriod === 'weekly' ? 'Weekly' : 'Monthly'})</Typography>
                <Typography variant="h3" sx={{ my: 1, fontWeight: 'bold' }}>
                  {costs[costPeriod].length > 0 ? `${costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0).toFixed(2)}` : '0.00'} <span style={{ fontSize: '0.6em' }}>{currency}</span>
                </Typography>
                <Typography variant="caption">{costs[costPeriod].length} records</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: 'info.light', color: 'info.contrastText', boxShadow: 3 }}>
              <CardContent>
                <Typography variant="subtitle2">Avg ({costPeriod === 'daily' ? 'Daily' : costPeriod === 'weekly' ? 'Weekly' : 'Monthly'})</Typography>
                <Typography variant="h3" sx={{ my: 1, fontWeight: 'bold' }}>
                  {costs[costPeriod].length > 0 ? `${(costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0) / costs[costPeriod].length).toFixed(2)}` : '0.00'} <span style={{ fontSize: '0.6em' }}>{currency}</span>
                </Typography>
                <Typography variant="caption">Average per {costPeriod}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ bgcolor: 'success.light', color: 'success.contrastText', boxShadow: 3 }}>
              <CardContent>
                <Typography variant="subtitle2">Current Account</Typography>
                <Typography variant="h6" sx={{ my: 1, fontWeight: 'bold', wordBreak: 'break-word' }}>
                  {accountName}
                </Typography>
                <Typography variant="caption">{accountId}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Cost Details - Summary Tiles */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}><TrendingDownIcon /></Avatar>
                <Box>
                  <Typography variant="caption">Total Spend</Typography>
                  <Typography variant="h6">
                    {costs[costPeriod].length > 0 ? `${costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0).toFixed(0)} ${currency}` : '--'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main', width: 48, height: 48 }}><TrendingDownIcon /></Avatar>
                <Box>
                  <Typography variant="caption">Avg Cost</Typography>
                  <Typography variant="h6">
                    {costs[costPeriod].length > 0 ? `${(costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0) / costs[costPeriod].length).toFixed(0)} ${currency}` : '--'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', width: 48, height: 48 }}><TrendingUpIcon /></Avatar>
                <Box>
                  <Typography variant="caption">Max Cost</Typography>
                  <Typography variant="h6">
                    {costs[costPeriod].length > 0 ? `${Math.max(...costs[costPeriod].map((c: any) => c.amount)).toFixed(0)} ${currency}` : '--'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'error.main', width: 48, height: 48 }}><TrendingDownIcon /></Avatar>
                <Box>
                  <Typography variant="caption">Min Cost</Typography>
                  <Typography variant="h6">
                    {costs[costPeriod].length > 0 ? `${Math.min(...costs[costPeriod].map((c: any) => c.amount)).toFixed(0)} ${currency}` : '--'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts and Detailed Breakdown */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={12} lg={8}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>Cost Trend - {costPeriod === 'daily' ? 'Daily' : costPeriod === 'weekly' ? 'Weekly' : 'Monthly'} Costs</Typography>
              {costs[costPeriod].length > 0 ? (
                <Box sx={{ height: 400 }}>
                  <Bar
                    data={{
                      labels: costs[costPeriod].map((c: any) => c.date),
                      datasets: [
                        {
                          label: `Cost (${currency})`,
                          data: costs[costPeriod].map((c: any) => c.amount),
                          backgroundColor: costPeriod === 'daily' ? '#1976d2' : costPeriod === 'weekly' ? '#388e3c' : '#fbc02d',
                          borderColor: costPeriod === 'daily' ? '#1565c0' : costPeriod === 'weekly' ? '#2e7d32' : '#f57f17',
                          borderWidth: 1,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { labels: { color: theme.palette.text.primary } },
                      },
                      scales: {
                        y: { beginAtZero: true, ticks: { color: theme.palette.text.primary } },
                        x: { ticks: { color: theme.palette.text.primary } },
                      },
                    }}
                  />
                </Box>
              ) : (
                <Alert severity="info">No {costPeriod} cost data available</Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={12} lg={4}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>Cost Summary</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Typography variant="caption">Total {costPeriod === 'daily' ? 'Daily' : costPeriod === 'weekly' ? 'Weekly' : 'Monthly'}</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {costs[costPeriod].length > 0 ? costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0).toFixed(2) : '0.00'} {currency}
                  </Typography>
                </Box>
                <Divider />
                <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Typography variant="caption">Avg Per {costPeriod === 'daily' ? 'Day' : costPeriod === 'weekly' ? 'Week' : 'Month'}</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {costs[costPeriod].length > 0 ? (costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0) / costs[costPeriod].length).toFixed(2) : '0.00'} {currency}
                  </Typography>
                </Box>
                <Divider />
                <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Typography variant="caption">Projected Annual</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {costs[costPeriod].length > 0 ? (costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0) / costs[costPeriod].length * (costPeriod === 'daily' ? 365 : costPeriod === 'weekly' ? 52 : 12)).toFixed(2) : '0.00'} {currency}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Cost Breakdown Table */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <Card sx={{ bgcolor: 'background.paper', color: 'text.primary', boxShadow: 2 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>{costPeriod === 'daily' ? 'Daily' : costPeriod === 'weekly' ? 'Weekly' : 'Monthly'} Cost Breakdown</Typography>
              {costs[costPeriod].length > 0 ? (
                <TableContainer sx={{ maxHeight: 400, overflow: 'auto' }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'action.hover' }}>
                        <TableCell>{costPeriod === 'daily' ? 'Date' : costPeriod === 'weekly' ? 'Week' : 'Month'}</TableCell>
                        <TableCell align="right">Cost ({currency})</TableCell>
                        <TableCell align="right">% of Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {costs[costPeriod].map((item: any, idx: number) => {
                        const total = costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0);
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
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>{costs[costPeriod].reduce((sum: number, c: any) => sum + c.amount, 0).toFixed(2)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>100.0%</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Alert severity="info">No cost data available for this account</Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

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
