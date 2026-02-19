import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Typography,
  Chip,
} from '@mui/material';
import { fetchServiceCosts } from '../api';

interface Service {
  name: string;
  cost: number;
  percentage: number;
}

interface ServiceBreakdownProps {
  userId: number;
  accountId: string;
}

export const ServiceBreakdown: React.FC<ServiceBreakdownProps> = ({ userId, accountId }) => {
  const [services, setServices] = useState<Service[]>([]);
  const [totalCost, setTotalCost] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadServiceCosts();
  }, [userId, accountId]);

  const loadServiceCosts = async () => {
    setLoading(true);
    try {
      const data = await fetchServiceCosts(userId, accountId);
      setServices(data.services || []);
      setTotalCost(data.total_cost || 0);
    } catch (error) {
      console.error('Failed to load service costs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getColorForService = (index: number): string => {
    const colors = [
      '#FF6B6B', // Red
      '#4ECDC4', // Teal
      '#45B7D1', // Blue
      '#FFA07A', // Light Salmon
      '#98D8C8', // Mint
      '#F7DC6F', // Yellow
    ];
    return colors[index % colors.length];
  };

  return (
    <Card sx={{ mt: 2 }}>
      <CardHeader title="Service-Level Cost Breakdown" />
      <CardContent>
        {loading && <LinearProgress />}
        
        {totalCost === 0 && !loading && (
          <Typography color="textSecondary">No cost data available</Typography>
        )}

        {services.length > 0 && (
          <>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6">Total Cost: ${totalCost.toFixed(2)}</Typography>
            </Box>

            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell>Service</TableCell>
                    <TableCell align="right">Cost</TableCell>
                    <TableCell align="center">Percentage</TableCell>
                    <TableCell>Visual</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {services.map((service, index) => (
                    <TableRow key={service.name} hover>
                      <TableCell>
                        <Chip
                          label={service.name}
                          sx={{
                            backgroundColor: getColorForService(index),
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          ${service.cost.toFixed(2)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">{service.percentage}%</Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <LinearProgress
                            variant="determinate"
                            value={service.percentage}
                            sx={{
                              flex: 1,
                              backgroundColor: '#e0e0e0',
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: getColorForService(index),
                              },
                            }}
                          />
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Summary Stats */}
            <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
              <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="caption" color="textSecondary">
                  Most Expensive Service
                </Typography>
                <Typography variant="h6" sx={{ mt: 1 }}>
                  {services.length > 0 && services[0].name}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  ${services.length > 0 && services[0].cost.toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="caption" color="textSecondary">
                  Number of Services
                </Typography>
                <Typography variant="h6" sx={{ mt: 1 }}>
                  {services.length}
                </Typography>
              </Box>

              <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="caption" color="textSecondary">
                  Daily Average
                </Typography>
                <Typography variant="h6" sx={{ mt: 1 }}>
                  ${(totalCost / 30).toFixed(2)}
                </Typography>
              </Box>
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );
};
