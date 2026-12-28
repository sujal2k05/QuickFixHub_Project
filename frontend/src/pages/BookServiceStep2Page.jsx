import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api } from '../services/api';
import { useBooking } from '../context/BookingContext';

export default function BookServiceStep2Page() {
  const navigate = useNavigate();
  const { bookingState, updateBooking } = useBooking();
  const { category, pincode, providers } = bookingState;
  const [selectedContact, setSelectedContact] = useState(
    bookingState.selectedProvider?.contact || providers[0]?.contact || ''
  );
  const [ratingSummaries, setRatingSummaries] = useState({});

  useEffect(() => {
    api.getRatingSummaries()
      .then((res) => setRatingSummaries(res || {}))
      .catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const chosen = providers.find((p) => p.contact === selectedContact);
    if (!chosen) return;
    updateBooking({ selectedProvider: chosen });
    navigate('/bookServiceStep3');
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/userDashboard"
        subtitle="Step 2 of 3"
        actions={
          <Link to="/bookServiceStep1" className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-left" /> Change Category
          </Link>
        }
      />

      <main className="qh-container-narrow">
        <div className="qh-stepper">
          <div className="qh-step-node completed">
            <div className="qh-step-circle"><i className="fas fa-check" /></div>
            <div className="qh-step-title">Trade &amp; Area</div>
          </div>
          <div className="qh-step-node active">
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
                Available Specialists
              </div>
              <h2 style={{ fontSize: '1.6rem', color: 'var(--charcoal)' }}>Choose Your Technician</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                Verified partners matching <strong>{category || 'Service'}</strong> in pincode{' '}
                <strong>{pincode || ''}</strong>
              </p>
            </div>
          </div>

          <div className="qh-card-body">
            <form onSubmit={handleSubmit}>
              {providers && providers.length > 0 ? (
                <>
                  {providers.map((provider) => {
                    const isSelected = selectedContact === provider.contact;
                    return (
                      <label
                        key={provider.contact}
                        className={`provider-editorial-card ${isSelected ? 'selected' : ''}`}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                          <div className="provider-avatar-badge">
                            {(provider.name || 'P').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: 'var(--charcoal)' }}>
                                {provider.name}
                              </h3>
                              <span className="qh-badge qh-badge-sage" style={{ fontSize: '0.7rem' }}>
                                <i className="fas fa-certificate" /> Verified
                              </span>
                              {ratingSummaries[provider.contact] ? (
                                <span className="qh-rating-pill">
                                  <i className="fas fa-star" />{' '}
                                  {Number(ratingSummaries[provider.contact].averageRating).toFixed(1)}{' '}
                                  <span style={{ fontWeight: 500, color: 'var(--muted)' }}>
                                    ({ratingSummaries[provider.contact].ratingCount})
                                  </span>
                                </span>
                              ) : (
                                <span className="qh-rating-pill empty">
                                  <i className="far fa-star" /> New
                                </span>
                              )}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.15rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
                              <span><i className="fas fa-briefcase" style={{ color: 'var(--terracotta)' }} /> {provider.category}</span>
                              <span><i className="fas fa-phone" style={{ color: 'var(--muted)' }} /> {provider.contact}</span>
                              {provider.serviceType && (
                                <span><i className="fas fa-wrench" /> {provider.serviceType}</span>
                              )}
                              {provider.openTime && provider.closeTime && (
                                <span><i className="fas fa-clock" /> {provider.openTime} &ndash; {provider.closeTime}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="selectedProvider"
                          className="editorial-radio"
                          checked={isSelected}
                          onChange={() => setSelectedContact(provider.contact)}
                          required
                        />
                      </label>
                    );
                  })}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                    <Link to="/bookServiceStep1" className="qh-btn qh-btn-secondary">
                      <i className="fas fa-arrow-left" /> Previous Step
                    </Link>
                    <button type="submit" className="qh-btn qh-btn-primary qh-btn-lg">
                      Continue to Confirmation <i className="fas fa-arrow-right" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="qh-empty-state">
                  <i className="fas fa-magnifying-glass-location qh-empty-icon" />
                  <h3 className="qh-empty-title">No Service Partners Found</h3>
                  <p className="qh-empty-desc">
                    We could not find registered specialists for {category || 'this category'} in
                    postal code {pincode || 'this area'}.
                  </p>
                  <Link to="/bookServiceStep1" className="qh-btn qh-btn-secondary">
                    <i className="fas fa-arrow-left" /> Change Category or Pincode
                  </Link>
                </div>
              )}
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
