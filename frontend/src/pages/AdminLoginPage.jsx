import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PasswordInput from '../components/PasswordInput';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.loginAdmin({ email, password });
      setSession({
        role: 'admin',
        name: res.admin,
        contact: null,
        user: null,
        provider: null,
        admin: res.admin,
      });
      navigate('/admindashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/index"
        subtitle="Operations"
        actions={
          <Link to="/index" className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-left" /> Home
          </Link>
        }
      />

      <main className="qh-container-narrow">
        <div className="qh-admin-card">
          <div className="qh-admin-header">
            <div className="qh-admin-mark">
              <i className="fas fa-shield-halved" />
            </div>
            <h1 className="editorial-heading" style={{ color: 'var(--white)', fontSize: '1.85rem', marginBottom: '0.35rem' }}>
              Admin Console
            </h1>
            <p style={{ color: 'var(--sand)', fontSize: '0.9rem' }}>
              Restricted operations access for platform oversight
            </p>
          </div>

          <div style={{ padding: '2.25rem' }}>
            {error && (
              <div className="qh-alert qh-alert-error">
                <i className="fas fa-circle-exclamation" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="qh-form-group">
                <label htmlFor="email" className="qh-label">Administrator Email</label>
                <div className="qh-input-wrap">
                  <i className="fas fa-envelope qh-input-icon" />
                  <input
                    type="email" id="email" name="email" className="qh-input"
                    placeholder="admin@quickfixhub.com" required autoComplete="email"
                    value={email} onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="qh-form-group">
                <label htmlFor="password" className="qh-label">Master Password</label>
                <PasswordInput
                  id="password" name="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                />
              </div>

              <button
                type="submit" className="qh-btn qh-btn-primary qh-btn-full qh-btn-lg"
                style={{ marginTop: '1.25rem' }} disabled={submitting}
              >
                <i className="fas fa-key" />{' '}
                {submitting ? 'Authenticating...' : 'Authenticate & Enter'}
              </button>
            </form>

            <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--muted)', textAlign: 'center' }}>
              QuickFixHub Platform &bull; Authorized Personnel Only
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
