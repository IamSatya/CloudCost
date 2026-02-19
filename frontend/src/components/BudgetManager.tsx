import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  LinearProgress,
  Chip,
  Grid,
  Typography,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { fetchBudgets, createBudget, deleteBudget } from '../api';

interface Budget {
  id: number;
  account_id: string;
  name: string;
  limit_amount: number;
  period: string;
  alert_threshold: number;
  created_at?: string;
}

interface BudgetManagerProps {
  userId: number;
  accountId?: string;
}

export const BudgetManager: React.FC<BudgetManagerProps> = ({ userId, accountId }) => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    account_id: accountId || '',
    name: '',
    limit_amount: '',
    period: 'monthly',
    alert_threshold: 80,
  });

  useEffect(() => {
    loadBudgets();
  }, [userId, accountId]);

  const loadBudgets = async () => {
    setLoading(true);
    try {
      const data = await fetchBudgets(userId, accountId);
      setBudgets(data);
    } catch (error) {
      console.error('Failed to load budgets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setFormData({
      account_id: accountId || '',
      name: '',
      limit_amount: '',
      period: 'monthly',
      alert_threshold: 80,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleCreateBudget = async () => {
    if (!formData.name || !formData.limit_amount || !formData.account_id) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await createBudget(userId, {
        ...formData,
        limit_amount: parseFloat(formData.limit_amount as string),
      });
      setOpenDialog(false);
      loadBudgets();
    } catch (error) {
      console.error('Failed to create budget:', error);
      alert('Failed to create budget');
    }
  };

  const handleDeleteBudget = async (budgetId: number) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await deleteBudget(userId, budgetId);
        loadBudgets();
      } catch (error) {
        console.error('Failed to delete budget:', error);
        alert('Failed to delete budget');
      }
    }
  };

  const getPeriodLabel = (period: string) => {
    const labels: Record<string, string> = {
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      annual: 'Annual',
    };
    return labels[period] || period;
  };

  const getSeverityColor = (threshold: number) => {
    if (threshold >= 90) return 'error';
    if (threshold >= 80) return 'warning';
    return 'success';
  };

  return (
    <Card sx={{ mt: 2 }}>
      <CardHeader
        title="Budget Management"
        action={
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            size="small"
            onClick={handleOpenDialog}
          >
            New Budget
          </Button>
        }
      />
      <CardContent>
        {loading && <LinearProgress />}
        {budgets.length === 0 && !loading && (
          <Alert severity="info">No budgets configured. Create one to set spending limits and alerts.</Alert>
        )}
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {budgets.map((budget) => (
            <Grid item xs={12} sm={6} md={4} key={budget.id}>
              <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {budget.name}
                      </Typography>
                      <Chip
                        label={getPeriodLabel(budget.period)}
                        size="small"
                        variant="outlined"
                        sx={{ mt: 1 }}
                      />
                    </Box>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => handleDeleteBudget(budget.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </Button>
                  </Box>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" color="textSecondary">
                      Budget Limit
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 1 }}>
                      ${budget.limit_amount.toFixed(2)}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(budget.alert_threshold, 100)}
                        sx={{ flex: 1 }}
                      />
                      <Chip
                        label={`${budget.alert_threshold}%`}
                        color={getSeverityColor(budget.alert_threshold)}
                        size="small"
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </CardContent>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Budget</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField
            label="Budget Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            fullWidth
            placeholder="e.g., EC2 Monthly Budget"
          />
          <TextField
            label="Account ID"
            value={formData.account_id}
            onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
            fullWidth
            disabled={!!accountId}
            placeholder="Your AWS Account ID"
          />
          <TextField
            label="Budget Limit ($)"
            type="number"
            value={formData.limit_amount}
            onChange={(e) => setFormData({ ...formData, limit_amount: e.target.value })}
            fullWidth
            inputProps={{ step: '0.01', min: '0' }}
          />
          <FormControl fullWidth>
            <InputLabel>Period</InputLabel>
            <Select
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value })}
              label="Period"
            >
              <MenuItem value="monthly">Monthly</MenuItem>
              <MenuItem value="quarterly">Quarterly</MenuItem>
              <MenuItem value="annual">Annual</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Alert Threshold (%)"
            type="number"
            value={formData.alert_threshold}
            onChange={(e) => setFormData({ ...formData, alert_threshold: parseInt(e.target.value) })}
            fullWidth
            inputProps={{ min: '0', max: '100' }}
            helperText="Alert when spending reaches this % of budget"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleCreateBudget} variant="contained">
            Create Budget
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};
