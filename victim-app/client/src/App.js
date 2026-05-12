import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      setUser({ userId, username: localStorage.getItem('username') });
    }
  }, []);

  const handleLogin = async (username, password) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        username,
        password
      });
      localStorage.setItem('userId', response.data.userId);
      localStorage.setItem('username', response.data.username);
      setUser(response.data);
    } catch (error) {
      alert('Login failed: ' + error.response?.data?.error);
    }
    setLoading(false);
  };

  const handleRegister = async (username, password) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, {
        username,
        password
      });
      localStorage.setItem('userId', response.data.userId);
      localStorage.setItem('username', response.data.username);
      setUser(response.data);
    } catch (error) {
      alert('Registration failed: ' + error.response?.data?.error);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <div className="app">
      <header>
        <h1>🛒 Shopping Store</h1>
        {user && <p>Logged in as: <strong>{user.username}</strong></p>}
      </header>
      
      {!user ? (
        <Auth onLogin={handleLogin} onRegister={handleRegister} loading={loading} />
      ) : (
        <Dashboard userId={user.userId} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
