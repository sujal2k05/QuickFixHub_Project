import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PasswordInput from '../components/PasswordInput';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProviderLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSession } = useAuth();
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success] = useState(location.state?.success || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const provider = await api.loginProvider({ contact, password });
      setSession({
        role: 'provider',
        name: provider.name,
        contact: provider.contact,
        user: null,
        provider,
        admin: null,
      });
      navigate('/providerDashboard');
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
          <Link to="/index" className="qh-brand" style={{ marginBottom: '1.5rem' }}>
            <div className="qh-brand-mark"><i className="fas fa-hammer" /></div>
            <div>
              <span className="qh-brand-title">QuickFixHub</span>
              <span className="qh-brand-subtitle">Partner Portal</span>
            </div>
          </Link>
          <span className="qh-hero-tag" style={{ marginTop: '0.5rem' }}>Partner Access</span>
          <h1 className="editorial-heading" style={{ fontSize: '2.15rem', marginTop: '0.35rem' }}>
            Welcome Back
          </h1>
          <p className="text-muted" style={{ fontSize: '0.95rem', marginTop: '0.35rem' }}>
            Sign in to your professional portal to manage appointments, review customer requests, and
            track your schedule.
          </p>
        </div>

        {success && (
          <div className="qh-alert qh-alert-success">
            <i className="fas fa-circle-check" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="qh-alert qh-alert-error">
            <i className="fas fa-circle-exclamation" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="qh-form-group">
            <label htmlFor="contact" className="qh-label">Registered Phone Number</label>
            <div className="qh-input-wrap">
              <i className="fas fa-phone qh-input-icon" />
              <input
                type="tel" id="contact" name="contact" className="qh-input"
                placeholder="10-digit mobile number" required pattern="[0-9]{10}" maxLength={10}
                value={contact} onChange={(e) => setContact(e.target.value)}
              />
            </div>
          </div>

          <div className="qh-form-group">
            <label htmlFor="password" className="qh-label">Partner Password</label>
            <PasswordInput
              id="password" name="password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your account password"
            />
          </div>

          <button
            type="submit" className="qh-btn qh-btn-primary qh-btn-full qh-btn-lg"
            style={{ marginTop: '1.25rem' }} disabled={submitting}
          >
            <i className="fas fa-arrow-right-to-bracket" />{' '}
            {submitting ? 'Signing In...' : 'Sign In to Partner Portal'}
          </button>
        </form>

        <div style={{ marginTop: '2.25rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)', fontSize: '0.9rem', color: 'var(--muted)', textAlign: 'center' }}>
          Want to grow your service business?{' '}
          <Link to="/provider_register" style={{ color: 'var(--terracotta)', fontWeight: 600, textDecoration: 'none' }}>
            Apply as a Service Partner
          </Link>
        </div>
      </div>

      <div
        className="qh-auth-visual-side"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=1200&auto=format&fit=crop')" }}
      >
        <div>
          <span className="qh-hero-tag" style={{ color: 'var(--sand-light)' }}>The Craftsman Network</span>
        </div>
        <div className="qh-auth-visual-content">
          <h2 className="editorial-heading" style={{ color: 'var(--white)', fontSize: '2.5rem', lineHeight: 1.2, marginBottom: '1rem' }}>
            &ldquo;Empowering skilled professionals with direct, reliable local homeowner clients.&rdquo;
          </h2>
          <p style={{ color: 'var(--sand-light)', fontSize: '1.05rem', lineHeight: 1.6, maxWidth: 480 }}>
            Over 500+ verified plumbers, electricians, and technicians manage their daily work orders
            through QuickFixHub.
          </p>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--sand)', zIndex: 2 }}>
          QuickFixHub Verified Partner Guarantee &bull; Fair Compensation &amp; Local Reach
        </div>
      </div>
    </div>
  );
}
