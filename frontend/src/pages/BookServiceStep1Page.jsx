import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { SERVICE_CATEGORIES } from '../constants/categories';
import { api } from '../services/api';
import { useBooking } from '../context/BookingContext';

export default function BookServiceStep1Page() {
  const navigate = useNavigate();
  const location = useLocation();
  const { bookingState, updateBooking } = useBooking();
  const [category, setCategory] = useState(location.state?.category || bookingState.category || '');
  const [pincode, setPincode] = useState(bookingState.pincode || '');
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
      setError(err.message || 'Unable to search providers right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/userDashboard"
        subtitle="Step 1 of 3"
        actions={
          <Link to="/userDashboard" className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-left" /> Back to Dashboard
          </Link>
        }
      />

      <main className="qh-container-narrow">
        <div className="qh-stepper">
          <div className="qh-step-node active">
            <div className="qh-step-circle">1</div>
            <div className="qh-step-title">Trade &amp; Area</div>
          </div>
          <div className="qh-step-node">
            <div className="qh-step-circle">2</div>
            <div className="qh-step-title">Select Partner</div>
          </div>
          <div className="qh-step-node">
            <div className="qh-step-circle">3</div>
            <div className="qh-step-title">Schedule &amp; Details</div>
          </div>
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--terracotta)', marginBottom: '0.25rem' }}>
                Initial Step
              </div>
              <h2 style={{ fontSize: '1.6rem', color: 'var(--charcoal)' }}>Select Service Category</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                We will locate certified professionals registered in your exact pincode.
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
                <label htmlFor="category" className="qh-label">Service Trade / Category *</label>
                <div className="qh-input-wrap">
                  <i className="fas fa-toolbox qh-input-icon" />
                  <select
                    id="category"
                    name="category"
                    className="qh-select"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">Select a trade category</option>
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="qh-form-group">
                <label htmlFor="pincode" className="qh-label">Service Location Pincode *</label>
                <div className="qh-input-wrap">
                  <i className="fas fa-map-pin qh-input-icon" />
                  <input
                    type="text"
                    id="pincode"
                    name="pincode"
                    className="qh-input"
                    pattern="[0-9]{6}"
                    required
                    placeholder="6-digit postal code"
                    maxLength={6}
                    title="Please enter a valid 6-digit postal code"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                  />
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '0.35rem' }}>
                  <i className="fas fa-info-circle" /> Service partners located in or serving this
                  postal code will be queried.
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                <Link to="/userDashboard" className="qh-btn qh-btn-secondary">Cancel</Link>
                <button type="submit" className="qh-btn qh-btn-primary qh-btn-lg" disabled={loading}>
                  {loading ? 'Searching...' : 'Find Available Providers'}{' '}
                  <i className="fas fa-arrow-right" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
