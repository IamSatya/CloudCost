import React, { useState, useEffect } from 'react';
import { fetchCosts } from '../api';
import { Paper, Typography, Box } from '@mui/material';
import { Alert } from '@mui/material';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

type Provider = 'aws' | 'azure' | 'gcp';

interface CostEntry {
  date: string;
  amount: number;
  currency: string;
}


const CostDashboard: React.FC<{ provider: Provider; accountId: string; userId: number }> = ({ provider, accountId, userId }) => {
  const [daily, setDaily] = useState<CostEntry[]>([]);
  const [weekly, setWeekly] = useState<CostEntry[]>([]);
  const [monthly, setMonthly] = useState<CostEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (accountId) {
      setError(null);
      fetchCosts(provider, accountId, 'daily', userId).then(data => {
        if (data.error) setError(data.error);
        setDaily(data.costs || []);
      });
      fetchCosts(provider, accountId, 'weekly', userId).then(data => {
        if (data.error) setError(data.error);
        setWeekly(data.costs || []);
      });
      fetchCosts(provider, accountId, 'monthly', userId).then(data => {
        if (data.error) setError(data.error);
        setMonthly(data.costs || []);
      });
    }
  }, [provider, accountId, userId]);

  if (!accountId) return (
    <Paper sx={{ p: 3 }} elevation={3}>
      <Typography variant="h5" gutterBottom>Cost Analysis</Typography>
      <Typography>Select an account to view costs.</Typography>
    </Paper>
  );

  // Calculate total cost till date (sum of all monthly costs)
  const totalCost = monthly.reduce((sum, c) => sum + c.amount, 0);
  const currency = monthly[0]?.currency || '';

  const chartData = (costs: CostEntry[], label: string, color: string) => ({
    labels: costs.map(c => c.date),
    datasets: [
      {
        label,
        data: costs.map(c => c.amount),
        borderColor: color,
        backgroundColor: color + '22',
        tension: 0.3,
      },
    ],
  });

  return (
    <Paper sx={{ p: 3 }} elevation={3}>
      <Typography variant="h5" gutterBottom>Cost Analysis</Typography>
      {error && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
        <Typography variant="h6">Current Total Cost:</Typography>
        <Typography variant="h3" color="primary">{totalCost.toFixed(2)} {currency}</Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1, minWidth: 300 }}>
          <Typography variant="subtitle1">Daily</Typography>
          <Line data={chartData(daily, 'Daily Cost', '#1976d2')} options={{ responsive: true, plugins: { legend: { display: false }, title: { display: false } } }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 300 }}>
          <Typography variant="subtitle1">Weekly</Typography>
          <Line data={chartData(weekly, 'Weekly Cost', '#388e3c')} options={{ responsive: true, plugins: { legend: { display: false }, title: { display: false } } }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 300 }}>
          <Typography variant="subtitle1">Monthly</Typography>
          <Line data={chartData(monthly, 'Monthly Cost', '#fbc02d')} options={{ responsive: true, plugins: { legend: { display: false }, title: { display: false } } }} />
        </Box>
      </Box>
    </Paper>
  );
};

export default CostDashboard;
