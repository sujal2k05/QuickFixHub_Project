import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PasswordInput from '../components/PasswordInput';
import { PROVIDER_CATEGORIES } from '../constants/categories';
import { api } from '../services/api';

export default function ProviderRegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    contact: '',
    email: '',
    age: '',
    address: '',
    area: '',
    city: '',
    pincode: '',
    category: '',
    serviceType: '',
    openTime: '',
    closeTime: '',
    latitude: '',
    longitude: '',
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
      await api.registerProvider(form);
      navigate('/providerLogin', {
        state: { success: 'Application submitted! Sign in after review or check your status.' },
      });
    } catch (err) {
      setError(err.message || 'Unable to submit partner application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/index"
        subtitle="Partner Onboarding"
        actions={
          <Link to="/providerLogin" className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-right-to-bracket" /> Partner Sign In
          </Link>
        }
      />

      <main className="qh-container-narrow" style={{ maxWidth: 920 }}>
        <div className="qh-hero-banner" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
          <span className="qh-hero-tag">Join Our Craftsman Network</span>
          <h1 className="qh-hero-title" style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>
            Register as a Professional Partner
          </h1>
          <p className="qh-hero-desc" style={{ fontSize: '0.98rem' }}>
            Connect with residential homeowners seeking verified plumbers, electricians, carpenters,
            and technicians. Grow your local reputation and steady service income.
          </p>
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div>
              <h2 className="editorial-heading" style={{ fontSize: '1.4rem' }}>
                Business &amp; Professional Credentials
              </h2>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
                All submissions are manually reviewed by our compliance team before activation
              </p>
            </div>
          </div>

          <div className="qh-card-body">
            {error && (
              <div className="qh-alert qh-alert-error">
                <i className="fas fa-circle-exclamation" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <h3 className="editorial-heading" style={{ fontSize: '1.15rem', marginBottom: '1.25rem', color: 'var(--terracotta)' }}>
                1. Personal &amp; Contact Details
              </h3>

              <div className="qh-form-grid-2">
                <div className="qh-form-group">
                  <label htmlFor="name" className="qh-label">Full Name / Trade Business Name *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-user-tie qh-input-icon" />
                    <input
                      type="text" id="name" name="name" className="qh-input"
                      placeholder="e.g. Ramesh Sharma" required minLength={2}
                      value={form.name} onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="qh-form-group">
                  <label htmlFor="contact" className="qh-label">Direct Phone / Mobile Number *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-phone qh-input-icon" />
                    <input
                      type="tel" id="contact" name="contact" className="qh-input"
                      placeholder="10-digit mobile number" required pattern="[0-9]{10}" maxLength={10}
                      value={form.contact} onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="qh-form-grid-2">
                <div className="qh-form-group">
                  <label htmlFor="email" className="qh-label">Professional Email Address *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-envelope qh-input-icon" />
                    <input
                      type="email" id="email" name="email" className="qh-input"
                      placeholder="provider@example.com" required
                      value={form.email} onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="qh-form-group">
                  <label htmlFor="age" className="qh-label">Age (Years) *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-calendar-alt qh-input-icon" />
                    <input
                      type="number" id="age" name="age" className="qh-input"
                      placeholder="Minimum age 18" required min={18} max={80}
                      value={form.age} onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <h3 className="editorial-heading" style={{ fontSize: '1.15rem', margin: '1.75rem 0 1.25rem 0', color: 'var(--terracotta)', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                2. Workshop Address &amp; Service Territory
              </h3>

              <div className="qh-form-group">
                <label htmlFor="address" className="qh-label">Business / Workshop Street Address *</label>
                <div className="qh-input-wrap">
                  <i className="fas fa-location-dot qh-input-icon" />
                  <input
                    type="text" id="address" name="address" className="qh-input"
                    placeholder="Shop / Unit number, building, street address" required
                    value={form.address} onChange={handleChange}
                  />
                </div>
              </div>

              <div className="qh-form-grid-3">
                <div className="qh-form-group">
                  <label htmlFor="area" className="qh-label">Operational Area *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-map-marked-alt qh-input-icon" />
                    <input
                      type="text" id="area" name="area" className="qh-input"
                      placeholder="e.g. Bandra West" required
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
                  <label htmlFor="pincode" className="qh-label">Base Pincode *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-map-pin qh-input-icon" />
                    <input
                      type="text" id="pincode" name="pincode" className="qh-input"
                      placeholder="6-digit pincode" required pattern="[0-9]{6}" maxLength={6}
                      value={form.pincode} onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <h3 className="editorial-heading" style={{ fontSize: '1.15rem', margin: '1.75rem 0 1.25rem 0', color: 'var(--terracotta)', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                3. Trade Specialization &amp; Operating Hours
              </h3>

              <div className="qh-form-grid-2">
                <div className="qh-form-group">
                  <label htmlFor="category" className="qh-label">Primary Trade Category *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-briefcase qh-input-icon" />
                    <select
                      id="category" name="category" className="qh-select" required
                      value={form.category} onChange={handleChange}
                    >
                      <option value="">Select Primary Trade</option>
                      {PROVIDER_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="qh-form-group">
                  <label htmlFor="serviceType" className="qh-label">Specialization / Core Focus *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-gears qh-input-icon" />
                    <input
                      type="text" id="serviceType" name="serviceType" className="qh-input"
                      placeholder="e.g. Pipe Replacement, RO Water Purifier, Modular Kitchens" required
                      value={form.serviceType} onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="qh-form-grid-2">
                <div className="qh-form-group">
                  <label className="qh-label">Daily Working Hours (Open &mdash; Close) *</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div className="qh-input-wrap">
                      <i className="fas fa-clock qh-input-icon" />
                      <input
                        type="time" id="openTime" name="openTime" className="qh-input"
                        required title="Opening Time"
                        value={form.openTime} onChange={handleChange}
                      />
                    </div>
                    <div className="qh-input-wrap">
                      <i className="fas fa-clock qh-input-icon" />
                      <input
                        type="time" id="closeTime" name="closeTime" className="qh-input"
                        required title="Closing Time"
                        value={form.closeTime} onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="qh-form-group">
                  <label className="qh-label">GPS Coordinates (Optional)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <input
                      type="text" id="latitude" name="latitude" className="qh-input no-icon"
                      placeholder="Latitude (e.g. 19.0760)"
                      value={form.latitude} onChange={handleChange}
                    />
                    <input
                      type="text" id="longitude" name="longitude" className="qh-input no-icon"
                      placeholder="Longitude (e.g. 72.8777)"
                      value={form.longitude} onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <h3 className="editorial-heading" style={{ fontSize: '1.15rem', margin: '1.75rem 0 1.25rem 0', color: 'var(--terracotta)', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                4. Account Security
              </h3>

              <div className="qh-form-group">
                <label htmlFor="password" className="qh-label">Create Secure Password *</label>
                <PasswordInput
                  id="password" name="password" value={form.password}
                  onChange={handleChange}
                  placeholder="Create a strong password (minimum 6 characters)"
                  minLength={6}
                />
              </div>

              <button
                type="submit" className="qh-btn qh-btn-primary qh-btn-full qh-btn-lg"
                style={{ marginTop: '1.5rem' }} disabled={submitting}
              >
                <i className="fas fa-paper-plane" />{' '}
                {submitting ? 'Submitting...' : 'Submit Partner Application for Review'}
              </button>
            </form>
          </div>
          <div className="qh-card-footer" style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--muted)' }}>
            Already a registered QuickFixHub service partner?{' '}
            <Link to="/providerLogin" style={{ color: 'var(--terracotta)', fontWeight: 600, textDecoration: 'none' }}>
              Sign in to your portal
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
