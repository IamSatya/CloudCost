import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Button,
  Alert,
  Chip,
  Typography,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { fetchAnomalies, acknowledgeAnomaly } from '../api';

interface Anomaly {
  id: number;
  account_id: string;
  anomaly_type: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  cost_value: number;
  date_detected: string;
  is_acknowledged: boolean;
}

interface AnomalyAlertsProps {
  userId: number;
  accountId?: string;
}

export const AnomalyAlerts: React.FC<AnomalyAlertsProps> = ({ userId, accountId }) => {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAnomalies();
  }, [userId, accountId]);

  const loadAnomalies = async () => {
    setLoading(true);
    try {
      const data = await fetchAnomalies(userId, accountId);
      setAnomalies(data);
    } catch (error) {
      console.error('Failed to load anomalies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledge = async (anomalyId: number) => {
    try {
      await acknowledgeAnomaly(userId, anomalyId);
      loadAnomalies();
    } catch (error) {
      console.error('Failed to acknowledge anomaly:', error);
      alert('Failed to acknowledge anomaly');
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <ErrorIcon sx={{ color: 'error.main' }} />;
      case 'medium':
        return <WarningIcon sx={{ color: 'warning.main' }} />;
      case 'low':
        return <WarningIcon sx={{ color: 'info.main' }} />;
      default:
        return undefined;
    }
  };

  const getSeverityColor = (severity: string): 'error' | 'warning' | 'info' | 'success' => {
    switch (severity) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'success';
    }
  };

  const unacknowledgedCount = anomalies.filter((a) => !a.is_acknowledged).length;

  return (
    <Card sx={{ mt: 2 }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6">Cost Anomalies</Typography>
            {unacknowledgedCount > 0 && (
              <Chip
                label={`${unacknowledgedCount} Active`}
                color="error"
                size="small"
              />
            )}
          </Box>
        }
        action={
          <Button size="small" onClick={loadAnomalies}>
            Refresh
          </Button>
        }
      />
      <CardContent>
        {loading && <LinearProgress />}
        {anomalies.length === 0 && !loading && (
          <Alert severity="success">No cost anomalies detected. Your spending is normal.</Alert>
        )}
        {anomalies.length > 0 && (
          <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell>Type</TableCell>
                  <TableCell>Severity</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Cost</TableCell>
                  <TableCell>Detected</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {anomalies.map((anomaly) => (
                  <TableRow
                    key={anomaly.id}
                    sx={{
                      backgroundColor: anomaly.is_acknowledged ? 'rgba(0,0,0,0.02)' : 'rgba(244,67,54,0.05)',
                      opacity: anomaly.is_acknowledged ? 0.7 : 1,
                    }}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                        {anomaly.anomaly_type.replace('_', ' ')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getSeverityIcon(anomaly.severity)}
                        label={anomaly.severity.toUpperCase()}
                        color={getSeverityColor(anomaly.severity)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{anomaly.description}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        ${anomaly.cost_value.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">
                        {new Date(anomaly.date_detected).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {anomaly.is_acknowledged ? (
                        <Chip
                          icon={<CheckCircleIcon />}
                          label="Acknowledged"
                          color="success"
                          variant="outlined"
                          size="small"
                        />
                      ) : (
                        <Chip
                          label="Active"
                          color="error"
                          variant="outlined"
                          size="small"
                        />
                      )}
                    </TableCell>
                    <TableCell align="center">
                      {!anomaly.is_acknowledged && (
                        <Button
                          size="small"
                          onClick={() => handleAcknowledge(anomaly.id)}
                        >
                          Acknowledge
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
};
