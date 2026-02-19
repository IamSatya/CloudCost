import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import HistoryPage from './components/HistoryPage';
import Login from './components/Login';

const App: React.FC = () => {
  const [user, setUser] = useState<{ username: string; user_id: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for existing session on mount
    const savedUser = localStorage.getItem('user');
    const savedUserId = localStorage.getItem('user_id');
    if (savedUser && savedUserId) {
      setUser({ username: savedUser, user_id: parseInt(savedUserId) });
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('user_id');
  };

  if (loading) {
    return <div style={{ minHeight: '100vh', background: '#18191A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><p style={{ color: '#fff' }}>Loading...</p></div>;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#18191A' }}>
      {!user ? (
        <Login onLogin={(username, user_id) => { 
          setUser({ username, user_id }); 
          localStorage.setItem('user', username);
          localStorage.setItem('user_id', user_id.toString());
        }} />
      ) : (
        <Router>
          <Routes>
            <Route path="/" element={<Dashboard user={user} onLogout={handleLogout} />} />
            <Route path="/history/:period" element={<HistoryPage user={user} onLogout={handleLogout} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      )}
    </div>
  );
};

export default App;
