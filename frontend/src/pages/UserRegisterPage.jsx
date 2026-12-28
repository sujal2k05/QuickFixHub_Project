import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PasswordInput from '../components/PasswordInput';
import { api } from '../services/api';

export default function UserRegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    contact: '',
    email: '',
    dob: '',
    address: '',
    area: '',
    city: '',
    pincode: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.registerUser(form);
      navigate('/userlogin', {
        state: { success: 'Registration complete! Please sign in to your account.' },
      });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="qh-auth-page">
      <div className="qh-auth-form-side" style={{ maxWidth: 680, padding: '2.5rem 3.5rem' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <Link to="/index" className="qh-brand">
            <div className="qh-brand-mark">
              <i className="fas fa-hammer" />
            </div>
            <div>
              <span className="qh-brand-title">QuickFixHub</span>
              <span className="qh-brand-subtitle">New Customer</span>
            </div>
          </Link>
        </div>

        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '2.2rem', color: 'var(--charcoal)', marginBottom: '0.35rem' }}>
            Create an Account
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
            Join India&apos;s curated on-demand home maintenance community
          </p>
        </div>

        {error && (
          <div className="qh-alert qh-alert-error">
            <i className="fas fa-circle-exclamation" />
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="qh-form-grid-2">
            <div className="qh-form-group">
              <label htmlFor="name" className="qh-label">Full Name *</label>
              <div className="qh-input-wrap">
                <i className="fas fa-user qh-input-icon" />
                <input
                  type="text" id="name" name="name" className="qh-input"
                  placeholder="e.g. Rahul Sharma" required minLength={2}
                  value={form.name} onChange={handleChange}
                />
              </div>
            </div>

            <div className="qh-form-group">
              <label htmlFor="contact" className="qh-label">Mobile Number *</label>
              <div className="qh-input-wrap">
                <i className="fas fa-phone qh-input-icon" />
                <input
                  type="tel" id="contact" name="contact" className="qh-input"
                  placeholder="10-digit number" required pattern="[0-9]{10}" maxLength={10}
                  value={form.contact} onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="qh-form-grid-2">
            <div className="qh-form-group">
              <label htmlFor="email" className="qh-label">Email Address *</label>
              <div className="qh-input-wrap">
                <i className="fas fa-envelope qh-input-icon" />
                <input
                  type="email" id="email" name="email" className="qh-input"
                  placeholder="name@example.com" required
                  value={form.email} onChange={handleChange}
                />
              </div>
            </div>

            <div className="qh-form-group">
              <label htmlFor="dob" className="qh-label">Date of Birth *</label>
              <div className="qh-input-wrap">
                <i className="fas fa-calendar qh-input-icon" />
                <input
                  type="date" id="dob" name="dob" className="qh-input" required
                  value={form.dob} onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="qh-form-group">
            <label htmlFor="address" className="qh-label">Street Address *</label>
            <div className="qh-input-wrap">
              <i className="fas fa-house qh-input-icon" />
              <input
                type="text" id="address" name="address" className="qh-input"
                placeholder="Flat/House No., Building, Street" required
                value={form.address} onChange={handleChange}
              />
            </div>
          </div>

          <div className="qh-form-grid-3">
            <div className="qh-form-group">
              <label htmlFor="area" className="qh-label">Area / Locality *</label>
              <div className="qh-input-wrap">
                <i className="fas fa-location-dot qh-input-icon" />
                <input
                  type="text" id="area" name="area" className="qh-input"
                  placeholder="e.g. Bandra" required
                  value={form.area} onChange={handleChange}
                />
              </div>
            </div>

            <div className="qh-form-group">
              <label htmlFor="city" className="qh-label">City *</label>
              <div className="qh-input-wrap">
                <i className="fas fa-city qh-input-icon" />
                <input
                  type="text" id="city" name="city" className="qh-input"
                  placeholder="e.g. Mumbai" required
                  value={form.city} onChange={handleChange}
                />
              </div>
            </div>

            <div className="qh-form-group">
              <label htmlFor="pincode" className="qh-label">Pincode *</label>
              <div className="qh-input-wrap">
                <i className="fas fa-map-pin qh-input-icon" />
                <input
                  type="text" id="pincode" name="pincode" className="qh-input"
                  placeholder="6 digits" required pattern="[0-9]{6}" maxLength={6}
                  value={form.pincode} onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="qh-form-group">
            <label htmlFor="password" className="qh-label">Account Password *</label>
            <PasswordInput
              id="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              minLength={6}
            />
          </div>

          <button
            type="submit"
            className="qh-btn qh-btn-primary qh-btn-full qh-btn-lg"
            style={{ marginTop: '0.75rem' }}
            disabled={submitting}
          >
            {submitting ? 'Registering...' : 'Complete Registration'}
          </button>
        </form>

        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', fontSize: '0.92rem', color: 'var(--muted)' }}>
          Already registered with QuickFixHub?{' '}
          <Link to="/userlogin" style={{ color: 'var(--terracotta)', fontWeight: 600, textDecoration: 'none' }}>
            Sign in to your account
          </Link>
        </div>
      </div>

      <div
        className="qh-auth-visual-side"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=1200&q=80')" }}
      >
        <div className="qh-auth-visual-content">
          <span className="qh-badge qh-badge-sand" style={{ background: 'rgba(255, 255, 255, 0.2)', color: 'white', border: 'none', backdropFilter: 'blur(8px)' }}>
            Craftsmanship First
          </span>
        </div>

        <div className="qh-auth-visual-content">
          <blockquote style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', lineHeight: 1.3, marginBottom: '1.5rem', fontStyle: 'italic' }}>
            &ldquo;Fixing everyday issues before they become home emergencies.&rdquo;
          </blockquote>
          <div style={{ fontSize: '0.95rem', color: '#EEE' }}>
            Access top-rated specialists in your exact pincode in 3 effortless clicks.
          </div>
        </div>
      </div>
    </div>
  );
}
