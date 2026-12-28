import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { SERVICE_CATEGORIES } from '../constants/categories';
import { api } from '../services/api';

export default function UserBookPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('');
  const [pincode, setPincode] = useState('');
  const [providers, setProviders] = useState([]);
  const [selectedContact, setSelectedContact] = useState('');
  const [ratingSummaries, setRatingSummaries] = useState({});

  useEffect(() => {
    api.getRatingSummaries()
      .then((res) => setRatingSummaries(res || {}))
      .catch(() => {});
  }, []);
  const [form, setForm] = useState({
    serviceTitle: '',
    serviceDescription: '',
    date: '',
    time: '',
  });
  const [slotInfo, setSlotInfo] = useState({ bookedTimes: [], openTime: '', closeTime: '' });
  const [issueFile, setIssueFile] = useState(null);
  const [issuePreview, setIssuePreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const chosen = providers.find((p) => p.contact === selectedContact);
    if (!chosen || !form.date) {
      setSlotInfo({
        bookedTimes: [],
        openTime: chosen?.openTime || '',
        closeTime: chosen?.closeTime || '',
      });
      return;
    }
    api.getBookedSlots(chosen.contact, form.date)
      .then((res) =>
        setSlotInfo({
          bookedTimes: res?.bookedTimes || [],
          openTime: res?.openTime || chosen.openTime || '',
          closeTime: res?.closeTime || chosen.closeTime || '',
        })
      )
      .catch(() => {});
  }, [providers, selectedContact, form.date]);

  const handleStep1Next = async () => {
    setError('');
    if (!category || !/^[0-9]{6}$/.test(pincode)) {
      setError('Please select a category and enter a valid 6-digit pincode.');
      return;
    }
    setLoading(true);
    try {
      const list = await api.searchProviders(category, pincode);
      setProviders(list);
      setSelectedContact(list[0]?.contact || '');
      setStep(2);
    } catch (err) {
      setError(err.message || 'Unable to load providers.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const chosen = providers.find((p) => p.contact === selectedContact);
    if (!chosen) {
      setError('Please select a service provider first.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.createOrder({
        serviceProviderName: chosen.name,
        serviceProviderContact: chosen.contact,
        ...form,
      });
      const createdId = res?.order?.id;
      if (issueFile && createdId) {
        try {
          await api.uploadIssuePhoto(createdId, issueFile);
        } catch {
          // ignore photo error so booking stays confirmed
        }
      }
      navigate('/userDashboard', { state: { successMessage: 'Service booked successfully!' } });
    } catch (err) {
      if (err.status === 401) {
        navigate('/userlogin', { state: { error: 'Please login before booking a service.' } });
        return;
      }
      setError(err.message || 'Booking failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/userDashboard"
        subtitle="Crafted Care"
        actions={
          <Link to="/userDashboard" className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-left" /> Dashboard
          </Link>
        }
      />

      <main className="qh-container-narrow">
        <div className="qh-stepper">
          {['Trade & Area', 'Select Partner', 'Confirm & Schedule'].map((label, idx) => {
            const num = idx + 1;
            const cls = step === num ? 'active' : step > num ? 'completed' : '';
            return (
              <div className={`qh-step-node ${cls}`} key={label}>
                <div className="qh-step-circle">
                  {step > num ? <i className="fas fa-check" /> : num}
                </div>
                <div className="qh-step-title">{label}</div>
              </div>
            );
          })}
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div>
              <span className="qh-hero-tag">Direct Booking</span>
              <h2 className="editorial-heading" style={{ fontSize: '1.45rem' }}>
                Reserve a Local Craftsperson
              </h2>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
                Fill in your requirements to book verified professionals in your neighborhood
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
              {step === 1 && (
                <div>
                  <div className="qh-form-group">
                    <label htmlFor="category" className="qh-label">Service Specialization *</label>
                    <div className="qh-input-wrap">
                      <i className="fas fa-toolbox qh-input-icon" />
                      <select
                        id="category" className="qh-select" required
                        value={category} onChange={(e) => setCategory(e.target.value)}
                      >
                        <option value="">Select a category</option>
                        {SERVICE_CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="qh-form-group">
                    <label htmlFor="pincode" className="qh-label">Service Postal Code (Pincode) *</label>
                    <div className="qh-input-wrap">
                      <i className="fas fa-location-dot qh-input-icon" />
                      <input
                        type="text" id="pincode" className="qh-input"
                        pattern="[0-9]{6}" maxLength={6} required
                        placeholder="e.g. 400050 (6 digits)"
                        value={pincode} onChange={(e) => setPincode(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
                    <button
                      type="button" className="qh-btn qh-btn-primary qh-btn-lg"
                      onClick={handleStep1Next} disabled={loading}
                    >
                      {loading ? 'Searching...' : 'Continue to Partner Selection'}{' '}
                      <i className="fas fa-arrow-right" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <label className="qh-label">Select Available Professional *</label>
                  {providers.length > 0 ? (
                    providers.map((provider) => {
                      const isSelected = selectedContact === provider.contact;
                      return (
                        <label
                          key={provider.contact}
                          className={`provider-editorial-card ${isSelected ? 'selected' : ''}`}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div className="provider-avatar-badge">
                              {(provider.name || 'P').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: 'var(--charcoal)', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {provider.name}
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
                              <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                                <i className="fas fa-phone" style={{ color: 'var(--sage)', fontSize: '0.75rem' }} />{' '}
                                {provider.contact} &bull;{' '}
                                <span className="qh-badge qh-badge-sand" style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem' }}>
                                  {provider.category}
                                </span>
                              </div>
                            </div>
                          </div>
                          <input
                            type="radio" className="editorial-radio"
                            checked={isSelected} onChange={() => setSelectedContact(provider.contact)}
                          />
                        </label>
                      );
                    })
                  ) : (
                    <div className="qh-empty-state">
                      <i className="fas fa-magnifying-glass-location qh-empty-icon" />
                      <h3 className="qh-empty-title">No Matching Providers Found</h3>
                      <p className="qh-empty-desc">
                        No registered professionals found for {category} in {pincode}.
                      </p>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                    <button type="button" className="qh-btn qh-btn-secondary" onClick={() => setStep(1)}>
                      <i className="fas fa-arrow-left" /> Previous
                    </button>
                    <button
                      type="button" className="qh-btn qh-btn-primary qh-btn-lg"
                      onClick={() => setStep(3)} disabled={providers.length === 0}
                    >
                      Continue to Schedule <i className="fas fa-arrow-right" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="qh-form-group">
                    <label htmlFor="serviceTitle" className="qh-label">
                      Service Title / Problem Summary *
                    </label>
                    <div className="qh-input-wrap">
                      <i className="fas fa-wrench qh-input-icon" />
                      <input
                        type="text" id="serviceTitle" className="qh-input" required
                        placeholder="e.g. Kitchen tap leaking and low water pressure"
                        value={form.serviceTitle}
                        onChange={(e) => setForm((p) => ({ ...p, serviceTitle: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="qh-form-group">
                    <label htmlFor="serviceDescription" className="qh-label">
                      Detailed Description of Work *
                    </label>
                    <textarea
                      id="serviceDescription" className="qh-textarea no-icon" rows={4} required
                      placeholder="Describe the problem, parts needed, or special access instructions..."
                      value={form.serviceDescription}
                      onChange={(e) => setForm((p) => ({ ...p, serviceDescription: e.target.value }))}
                    />
                  </div>

                  <div className="qh-form-grid-2">
                    <div className="qh-form-group">
                      <label htmlFor="date" className="qh-label">Preferred Date *</label>
                      <div className="qh-input-wrap">
                        <i className="fas fa-calendar-day qh-input-icon" />
                        <input
                          type="date" id="date" className="qh-input" min={today} required
                          value={form.date}
                          onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="qh-form-group">
                      <label htmlFor="time" className="qh-label">Preferred Time Slot *</label>
                      <div className="qh-input-wrap">
                        <i className="fas fa-clock qh-input-icon" />
                        <input
                          type="time" id="time" className="qh-input" required
                          min={slotInfo.openTime || undefined}
                          max={slotInfo.closeTime || undefined}
                          value={form.time}
                          onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  {((slotInfo.openTime && slotInfo.closeTime) || slotInfo.bookedTimes.length > 0) && (
                    <div className="qh-slot-notice" style={{ marginTop: '-0.5rem', marginBottom: '1.25rem' }}>
                      {slotInfo.openTime && slotInfo.closeTime && (
                        <span>
                          <i className="fas fa-business-time" style={{ color: 'var(--terracotta)' }} />{' '}
                          Working hours: <strong>{slotInfo.openTime} &ndash; {slotInfo.closeTime}</strong>
                        </span>
                      )}
                      {slotInfo.bookedTimes.length > 0 && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <span className="text-muted">&bull; Already booked on {form.date}:</span>
                          {slotInfo.bookedTimes.map((t) => (
                            <span key={t} className="qh-slot-taken-pill">{t}</span>
                          ))}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="qh-form-group">
                    <label className="qh-label">Attach Issue Photo (Optional)</label>
                    <label className="qh-upload-box" htmlFor="wizardIssuePhoto">
                      {issuePreview ? (
                        <img src={issuePreview} alt="Issue preview" className="qh-upload-preview" />
                      ) : (
                        <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', background: 'var(--terracotta-light)', color: 'var(--terracotta)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', flexShrink: 0 }}>
                          <i className="fas fa-camera" />
                        </div>
                      )}
                      <div style={{ fontSize: '0.85rem' }}>
                        <div style={{ fontWeight: 600, color: 'var(--charcoal)' }}>
                          {issueFile ? issueFile.name : 'Upload a photo of the problem'}
                        </div>
                        <div style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
                          JPEG, PNG, or WebP &bull; Max 5 MB
                        </div>
                      </div>
                      <input
                        id="wizardIssuePhoto"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 5 * 1024 * 1024) {
                            setError('Issue photo must be 5 MB or smaller.');
                            return;
                          }
                          setError('');
                          setIssueFile(file);
                          setIssuePreview(URL.createObjectURL(file));
                        }}
                      />
                    </label>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                    <button type="button" className="qh-btn qh-btn-secondary" onClick={() => setStep(2)}>
                      <i className="fas fa-arrow-left" /> Previous
                    </button>
                    <button type="submit" className="qh-btn qh-btn-primary qh-btn-lg" disabled={loading}>
                      <i className="fas fa-calendar-check" />{' '}
                      {loading ? 'Booking...' : 'Confirm Booking Request'}
                    </button>
                  </div>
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
