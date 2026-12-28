import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PasswordInput from '../components/PasswordInput';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UserLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSession } = useAuth();
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(location.state?.error || '');
  const [success] = useState(location.state?.success || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await api.loginUser({ contact, password });
      setSession({
        role: 'user',
        name: user.name,
        contact: user.contact,
        user,
        provider: null,
        admin: null,
      });
      navigate('/userDashboard');
    } catch (err) {
      setError(err.message || 'Invalid contact or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="qh-auth-page">
      <div className="qh-auth-form-side">
        <div style={{ marginBottom: '2.25rem' }}>
          <Link to="/index" className="qh-brand">
            <div className="qh-brand-mark">
              <i className="fas fa-hammer" />
            </div>
            <div>
              <span className="qh-brand-title">QuickFixHub</span>
              <span className="qh-brand-subtitle">Customer Portal</span>
            </div>
          </Link>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.25rem', color: 'var(--charcoal)', marginBottom: '0.4rem' }}>
            Welcome back
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
            Enter your mobile number and password to access your bookings
          </p>
        </div>

        {success && (
          <div className="qh-alert qh-alert-success">
            <i className="fas fa-circle-check" style={{ fontSize: '1.1rem' }} />
            <div>{success}</div>
          </div>
        )}

        {error && (
          <div className="qh-alert qh-alert-error">
            <i className="fas fa-circle-exclamation" style={{ fontSize: '1.1rem' }} />
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="qh-form-group">
            <label htmlFor="contact" className="qh-label">Registered Mobile Number</label>
            <div className="qh-input-wrap">
              <i className="fas fa-phone qh-input-icon" />
              <input
                type="tel"
                id="contact"
                name="contact"
                className="qh-input"
                placeholder="10-digit mobile number"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                autoComplete="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </div>
          </div>

          <div className="qh-form-group">
            <label htmlFor="password" className="qh-label">Password</label>
            <PasswordInput
              id="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your account password"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="qh-btn qh-btn-primary qh-btn-full qh-btn-lg"
            style={{ marginTop: '1rem' }}
            disabled={submitting}
          >
            {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div style={{ marginTop: '2.25rem', paddingTop: '1.75rem', borderTop: '1px solid var(--border)', fontSize: '0.92rem', color: 'var(--muted)' }}>
          New to QuickFixHub?{' '}
          <Link to="/user_register" style={{ color: 'var(--terracotta)', fontWeight: 600, textDecoration: 'none' }}>
            Create a Customer Account
          </Link>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <Link to="/index" style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <i className="fas fa-arrow-left" /> Return to Homepage
          </Link>
        </div>
      </div>

      <div
        className="qh-auth-visual-side"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=80')" }}
      >
        <div className="qh-auth-visual-content">
          <span className="qh-badge qh-badge-sand" style={{ background: 'rgba(255, 255, 255, 0.2)', color: 'white', border: 'none', backdropFilter: 'blur(8px)' }}>
            QuickFixHub Guarantee
          </span>
        </div>

        <div className="qh-auth-visual-content">
          <blockquote style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', lineHeight: 1.3, marginBottom: '1.5rem', fontStyle: 'italic' }}>
            &ldquo;Reliable, skilled hands for every corner of your home.&rdquo;
          </blockquote>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--terracotta)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
              QF
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Curated Trade Network</div>
              <div style={{ fontSize: '0.82rem', color: '#DDD' }}>Over 5,000+ happy homes served</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
