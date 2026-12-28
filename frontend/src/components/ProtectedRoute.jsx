import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role, children }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="qh-container" style={{ textAlign: 'center', padding: '5rem 1.5rem' }}>
        <p className="text-muted">Loading your workspace...</p>
      </div>
    );
  }

  if (role === 'user' && session.role !== 'user') {
    return <Navigate to="/userlogin" replace />;
  }
  if (role === 'provider' && session.role !== 'provider') {
    return <Navigate to="/providerLogin" replace />;
  }
  if (role === 'admin' && session.role !== 'admin') {
    return <Navigate to="/adminLogin" replace />;
  }

  return children;
}
