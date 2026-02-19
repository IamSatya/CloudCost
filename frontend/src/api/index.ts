// API integration layer for backend endpoints
import axios from 'axios';

const API_BASE = 'http://localhost:8000'; // Adjust as needed

const getHeaders = (userId: number) => ({
  'x-user-id': userId.toString(),
});

export const fetchAccounts = async (provider: string, userId: number) => {
  const res = await axios.get(`${API_BASE}/${provider}/accounts`, { headers: getHeaders(userId) });
  return res.data;
};

export const addAccount = async (provider: string, account: any, userId: number) => {
  const res = await axios.post(`${API_BASE}/${provider}/accounts`, account, { headers: getHeaders(userId) });
  return res.data;
};

export const fetchCosts = async (provider: string, accountId: string, period: string, userId: number, startDate?: string, endDate?: string) => {
  try {
    const params: any = { account_id: accountId, period };
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const res = await axios.get(`${API_BASE}/${provider}/costs`, { params, headers: getHeaders(userId) });
    return res.data;
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      return { error: error.response.data.detail };
    }
    return { error: 'Unknown error occurred' };
  }
};

export const deleteAccount = async (provider: string, accountId: string, userId: number) => {
  const res = await axios.delete(`${API_BASE}/${provider}/accounts`, { params: { account_id: accountId }, headers: getHeaders(userId) });
  return res.data;
};

// Budget Management API Functions
export const fetchBudgets = async (userId: number, accountId?: string) => {
  try {
    const params: any = {};
    if (accountId) params.account_id = accountId;
    const res = await axios.get(`${API_BASE}/budgets`, { params, headers: getHeaders(userId) });
    return res.data;
  } catch (error: any) {
    console.error('Failed to fetch budgets:', error);
    return [];
  }
};

export const createBudget = async (userId: number, budgetData: any) => {
  try {
    const res = await axios.post(`${API_BASE}/budgets`, budgetData, { headers: getHeaders(userId) });
    return res.data;
  } catch (error: any) {
    throw error;
  }
};

export const deleteBudget = async (userId: number, budgetId: number) => {
  try {
    const res = await axios.delete(`${API_BASE}/budgets/${budgetId}`, { headers: getHeaders(userId) });
    return res.data;
  } catch (error: any) {
    throw error;
  }
};

// Anomaly Detection API Functions
export const fetchAnomalies = async (userId: number, accountId?: string, unacknowledgedOnly: boolean = false) => {
  try {
    const params: any = {};
    if (accountId) params.account_id = accountId;
    if (unacknowledgedOnly) params.unacknowledged_only = true;
    const res = await axios.get(`${API_BASE}/anomalies`, { params, headers: getHeaders(userId) });
    return res.data;
  } catch (error: any) {
    console.error('Failed to fetch anomalies:', error);
    return [];
  }
};

export const acknowledgeAnomaly = async (userId: number, anomalyId: number) => {
  try {
    const res = await axios.post(`${API_BASE}/anomalies/${anomalyId}/acknowledge`, {}, { headers: getHeaders(userId) });
    return res.data;
  } catch (error: any) {
    throw error;
  }
};

// Service Cost Breakdown API Functions
export const fetchServiceCosts = async (userId: number, accountId: string, startDate?: string, endDate?: string) => {
  try {
    const params: any = { account_id: accountId };
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const res = await axios.get(`${API_BASE}/aws/services`, { params, headers: getHeaders(userId) });
    return res.data;
  } catch (error: any) {
    console.error('Failed to fetch service costs:', error);
    return { total_cost: 0, services: [] };
  }
};
