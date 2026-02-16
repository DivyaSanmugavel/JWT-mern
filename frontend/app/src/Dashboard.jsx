import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

const Dashboard = ({ user, token, onLogout }) => {
  const [profile, setProfile] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Setup axios with token
  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  // Fetch protected data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch profile
        const profileRes = await api.get('/profile');
        setProfile(profileRes.data);

        // Fetch dashboard
        const dashboardRes = await api.get('/dashboard');
        setDashboard(dashboardRes.data);

      } catch (error) {
        setError('Failed to fetch data. Token might be expired.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  // Handle logout
  const handleLogout = () => {
    onLogout();
  };

  // Decode token to show expiry (for learning)
  const decodeToken = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      return payload;
    } catch (e) {
      return null;
    }
  };

  const tokenData = decodeToken(token);
  const expiryDate = tokenData?.exp 
    ? new Date(tokenData.exp * 1000).toLocaleString() 
    : 'Unknown';

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="header">
        <h2>🎉 Welcome, {user?.name}!</h2>
        <button onClick={handleLogout} className="logout-btn">
          🚪 Logout
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="content">
        {/* User Profile Card */}
        <div className="card">
          <h3>👤 Your Profile</h3>
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>User ID:</strong> {user?.id}</p>
        </div>

        {/* Dashboard Stats */}
        {dashboard && (
          <div className="card">
            <h3>📊 Dashboard Stats</h3>
            <p><strong>Posts:</strong> {dashboard.stats.posts}</p>
            <p><strong>Followers:</strong> {dashboard.stats.followers}</p>
            <p><strong>Following:</strong> {dashboard.stats.following}</p>
            <p><small>Last updated: {dashboard.timestamp}</small></p>
          </div>
        )}

        {/* JWT Info Card */}
        <div className="card jwt-info">
          <h3>🔑 JWT Token Info</h3>
          <p><strong>Token expires:</strong> {expiryDate}</p>
          <p><strong>Token preview:</strong></p>
          <code className="token-preview">
            {token.substring(0, 50)}...
          </code>
          <p className="small">
            Token contains: {JSON.stringify(tokenData, null, 2)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;