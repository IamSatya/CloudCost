import { createTheme } from '@mui/material/styles';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
    secondary: { main: '#388e3c' },
    background: { default: '#f5f6fa', paper: '#fff' },
    text: { primary: '#222', secondary: '#555' },
  },
});

export default lightTheme;
