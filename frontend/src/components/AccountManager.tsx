import React, { useState, useEffect } from 'react';
import { fetchAccounts, addAccount, deleteAccount } from '../api';
import { Box, Typography, MenuItem, Select, FormControl, InputLabel, TextField, Button, Paper, List, ListItem, ListItemText, IconButton, Snackbar, Alert, Stack } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

type Provider = 'aws' | 'azure' | 'gcp';

interface Account {
  id: string;
  name: string;
  credentials: Record<string, any>;
}

const AccountManager: React.FC<{ userId: number; onSelect: (provider: Provider, accountId: string) => void }> = ({ userId, onSelect }) => {
  const [provider, setProvider] = useState<Provider>('aws');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [form, setForm] = useState({ id: '', name: '', credentials: '' });
  const [refresh, setRefresh] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchAccounts(provider, userId).then(setAccounts);
  }, [provider, refresh, userId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      JSON.parse(form.credentials || '{}');
    } catch {
      setError('Credentials must be valid JSON');
      return;
    }
    try {
      await addAccount(provider, {
        id: form.id,
        name: form.name,
        credentials: JSON.parse(form.credentials || '{}'),
      }, userId);
      setForm({ id: '', name: '', credentials: '' });
      setRefresh(r => !r);
      setSuccess('Account added!');
    } catch (err) {
      setError('Failed to add account');
    }
  };

  const handleDelete = async (accountId: string) => {
    try {
      await deleteAccount(provider, accountId, userId);
      setRefresh(r => !r);
      setSuccess('Account deleted!');
    } catch {
      setError('Failed to delete account');
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 4, width: '100%', maxWidth: '1000px', mx: 'auto' }} elevation={3}>
      <Typography variant="h5" gutterBottom>Account Management</Typography>
      <Box component="form" onSubmit={handleAdd} sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Provider</InputLabel>
          <Select value={provider} label="Provider" onChange={e => setProvider(e.target.value as Provider)}>
            <MenuItem value="aws">AWS</MenuItem>
            <MenuItem value="azure">Azure</MenuItem>
            <MenuItem value="gcp">GCP</MenuItem>
          </Select>
        </FormControl>
        <TextField label="Account ID" value={form.id} onChange={e => setForm(f => ({ ...f, id: e.target.value }))} required />
        <TextField label="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
        <TextField label="Credentials (JSON)" value={form.credentials} onChange={e => setForm(f => ({ ...f, credentials: e.target.value }))} sx={{ minWidth: 200 }} />
        <Button type="submit" variant="contained">Add Account</Button>
      </Box>
      <List>
        {accounts.map(acc => (
          <ListItem key={acc.id}
            secondaryAction={
              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AccountBalanceWalletIcon />}
                  onClick={() => onSelect(provider, acc.id)}
                >
                  View Cost
                </Button>
                <IconButton edge="end" color="error" onClick={() => handleDelete(acc.id)}>
                  <DeleteIcon />
                </IconButton>
              </Stack>
            }
          >
            <ListItemText primary={acc.name} secondary={acc.id} />
          </ListItem>
        ))}
      </List>
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError(null)}>
        <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>
      </Snackbar>
      <Snackbar open={!!success} autoHideDuration={2000} onClose={() => setSuccess(null)}>
        <Alert severity="success" onClose={() => setSuccess(null)}>{success}</Alert>
      </Snackbar>
    </Paper>
  );
};

export default AccountManager;
