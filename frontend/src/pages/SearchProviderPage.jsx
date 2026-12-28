import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { SERVICE_CATEGORIES } from '../constants/categories';
import { api } from '../services/api';
import { useBooking } from '../context/BookingContext';

export default function SearchProviderPage() {
  const navigate = useNavigate();
  const { updateBooking } = useBooking();
  const [category, setCategory] = useState('');
  const [pincode, setPincode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const providers = await api.searchProviders(category, pincode);
      updateBooking({ category, pincode, providers, selectedProvider: providers[0] || null });
      navigate('/bookServiceStep2');
    } catch (err) {
      setError(err.message || 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/index"
        subtitle="Crafted Care"
        actions={
          <Link to="/userDashboard" className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-left" /> Dashboard
          </Link>
        }
      />

      <main className="qh-container-narrow">
        <div className="qh-hero-banner" style={{ padding: '2.25rem 2rem', marginBottom: '2rem' }}>
          <span className="qh-hero-tag">Directory Search</span>
          <h1 className="qh-hero-title" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
            Find Service Experts Near You
          </h1>
          <p className="qh-hero-desc" style={{ fontSize: '0.95rem' }}>
            Browse certified plumbers, electricians, carpenters, and technicians registered in your
            municipal pincode.
          </p>
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div>
              <h2 className="editorial-heading" style={{ fontSize: '1.35rem' }}>
                Locate Registered Partners
              </h2>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>
                Select trade specialization and enter your 6-digit postal code
              </p>
            </div>
          </div>

          <div className="qh-card-body">
            {error && (
              <div className="qh-alert qh-alert-error">
                <i className="fas fa-circle-exclamation" />
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="qh-form-group">
                <label htmlFor="category" className="qh-label">Trade Specialization *</label>
                <div className="qh-input-wrap">
                  <i className="fas fa-briefcase qh-input-icon" />
                  <select
                    id="category"
                    name="category"
                    className="qh-select"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">Select Service Category</option>
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="qh-form-group">
                <label htmlFor="pincode" className="qh-label">6-Digit Location Pincode *</label>
                <div className="qh-input-wrap">
                  <i className="fas fa-location-dot qh-input-icon" />
                  <input
                    type="text"
                    id="pincode"
                    name="pincode"
                    className="qh-input"
                    pattern="[0-9]{6}"
                    required
                    placeholder="e.g. 400050"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="qh-btn qh-btn-primary qh-btn-full qh-btn-lg"
                style={{ marginTop: '0.75rem' }}
                disabled={loading}
              >
                <i className="fas fa-magnifying-glass" />{' '}
                {loading ? 'Searching...' : 'Search Available Technicians'}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
