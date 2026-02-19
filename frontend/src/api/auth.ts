import axios from 'axios';

const API_BASE = 'http://localhost:8000';

export const login = async (username: string, password: string) => {
  const res = await axios.post(`${API_BASE}/login`, { username, password });
  return res.data;
};
