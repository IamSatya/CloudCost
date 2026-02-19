import React, { useState } from 'react';
import { Box, Button, TextField, Paper, Typography, Alert } from '@mui/material';
import { login as loginApi } from '../api/auth';

const Login: React.FC<{ onLogin: (username: string, user_id: number) => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username || !password) {
      setError('Please enter username and password');
      return;
    }
    try {
      const response = await loginApi(username, password);
      onLogin(response.username, response.user_id);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Login failed');
    }
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 360, mx: 'auto', mt: 8 }} elevation={3}>
      <Typography variant="h5" gutterBottom>Login</Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField label="Username" value={username} onChange={e => setUsername(e.target.value)} required />
        <TextField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        <Button type="submit" variant="contained">Login</Button>
        {error && <Alert severity="error">{error}</Alert>}
      </Box>
    </Paper>
  );
};

export default Login;
