import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api } from '../services/api';
import { useBooking } from '../context/BookingContext';

export default function BookServiceStep3Page() {
  const navigate = useNavigate();
  const { bookingState, resetBooking } = useBooking();
  const provider = bookingState.selectedProvider;
  const [form, setForm] = useState({
    serviceTitle: '',
    serviceDescription: '',
    date: '',
    time: '',
  });
  const [slotInfo, setSlotInfo] = useState({
    bookedTimes: [],
    openTime: provider?.openTime || '',
    closeTime: provider?.closeTime || '',
  });
  const [issueFile, setIssueFile] = useState(null);
  const [issuePreview, setIssuePreview] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!provider?.contact || !form.date) {
      setSlotInfo({
        bookedTimes: [],
        openTime: provider?.openTime || '',
        closeTime: provider?.closeTime || '',
      });
      return;
    }
    api.getBookedSlots(provider.contact, form.date)
      .then((res) =>
        setSlotInfo({
          bookedTimes: res?.bookedTimes || [],
          openTime: res?.openTime || provider?.openTime || '',
          closeTime: res?.closeTime || provider?.closeTime || '',
        })
      )
      .catch(() => {});
  }, [provider?.contact, provider?.openTime, provider?.closeTime, form.date]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Issue photo must be 5 MB or smaller.');
      return;
    }
    setError('');
    setIssueFile(file);
    setIssuePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createOrder({
        serviceProviderName: provider?.name || '',
        serviceProviderContact: provider?.contact || '',
        ...form,
      });
      const createdId = res?.order?.id;
      if (issueFile && createdId) {
        try {
          await api.uploadIssuePhoto(createdId, issueFile);
        } catch {
          // Booking succeeded even if photo upload had an issue
        }
      }
      resetBooking();
      navigate('/userDashboard', {
        state: { successMessage: 'Service booked successfully!' },
      });
    } catch (err) {
      if (err.status === 401) {
        navigate('/userlogin', {
          state: { error: 'Please login before booking a service.' },
        });
        return;
      }
      setError(err.message || 'Unable to book service. Please try again.');
    } finally {
      setSubmitting(false);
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
          <div className="qh-step-node completed">
            <div className="qh-step-circle"><i className="fas fa-check" /></div>
            <div className="qh-step-title">Trade &amp; Area</div>
          </div>
          <div className="qh-step-node completed">
            <div className="qh-step-circle"><i className="fas fa-check" /></div>
            <div className="qh-step-title">Select Partner</div>
          </div>
          <div className="qh-step-node active">
            <div className="qh-step-circle">3</div>
            <div className="qh-step-title">Confirm &amp; Schedule</div>
          </div>
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div>
              <span className="qh-hero-tag" style={{ marginBottom: '0.25rem' }}>Final Step</span>
              <h2 className="editorial-heading" style={{ fontSize: '1.45rem' }}>
                Appointment Schedule &amp; Work Details
              </h2>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
                Describe your requirements and pick a preferred date and time for service arrival
              </p>
            </div>
          </div>

          <div className="qh-card-body">
            <div className="qh-provider-summary">
              <div className="qh-provider-lead">
                <div className="qh-provider-avatar">
                  {(provider?.name || 'P').charAt(0).toUpperCase()}
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--terracotta)', fontWeight: 700, display: 'block' }}>
                    Assigned Professional
                  </span>
                  <h3 className="editorial-heading" style={{ fontSize: '1.25rem', marginTop: '0.15rem' }}>
                    {provider?.name || 'Selected Professional'}
                  </h3>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <span className="qh-provider-meta-pill">
                  <i className="fas fa-briefcase" style={{ color: 'var(--terracotta)' }} />
                  {provider?.category || bookingState.category || 'General'}
                </span>
                <span className="qh-provider-meta-pill">
                  <i className="fas fa-phone" style={{ color: 'var(--sage)' }} />
                  {provider?.contact || 'Verified'}
                </span>
                <span className="qh-provider-meta-pill">
                  <i className="fas fa-location-dot" style={{ color: 'var(--amber)' }} />
                  {bookingState.pincode || '-'}
                </span>
                {(slotInfo.openTime && slotInfo.closeTime) && (
                  <span className="qh-provider-meta-pill">
                    <i className="fas fa-clock" style={{ color: 'var(--charcoal)' }} />
                    {slotInfo.openTime} &ndash; {slotInfo.closeTime}
                  </span>
                )}
              </div>
            </div>

            {error && (
              <div className="qh-alert qh-alert-error">
                <i className="fas fa-circle-exclamation" />
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="qh-form-group">
                <label htmlFor="serviceTitle" className="qh-label">Service Request Title *</label>
                <div className="qh-input-wrap">
                  <i className="fas fa-wrench qh-input-icon" />
                  <input
                    type="text"
                    id="serviceTitle"
                    name="serviceTitle"
                    className="qh-input"
                    required
                    placeholder="e.g. Master bathroom sink drain leakage repair"
                    value={form.serviceTitle}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="qh-form-group">
                <label htmlFor="serviceDescription" className="qh-label">
                  Detailed Description of Work *
                </label>
                <textarea
                  id="serviceDescription"
                  name="serviceDescription"
                  className="qh-textarea no-icon"
                  rows={4}
                  required
                  placeholder="Describe the issue in detail: symptoms, parts needing replacement, or specific instructions for the technician..."
                  value={form.serviceDescription}
                  onChange={handleChange}
                />
              </div>

              <div className="qh-form-grid-2">
                <div className="qh-form-group">
                  <label htmlFor="date" className="qh-label">Preferred Date *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-calendar-day qh-input-icon" />
                    <input
                      type="date"
                      id="date"
                      name="date"
                      className="qh-input"
                      min={today}
                      required
                      value={form.date}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="qh-form-group">
                  <label htmlFor="time" className="qh-label">Preferred Arrival Time *</label>
                  <div className="qh-input-wrap">
                    <i className="fas fa-clock qh-input-icon" />
                    <input
                      type="time"
                      id="time"
                      name="time"
                      className="qh-input"
                      required
                      min={slotInfo.openTime || undefined}
                      max={slotInfo.closeTime || undefined}
                      value={form.time}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {(slotInfo.openTime && slotInfo.closeTime) || slotInfo.bookedTimes.length > 0 ? (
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
              ) : null}

              <div className="qh-form-group">
                <label className="qh-label">Attach Issue Photo (Optional)</label>
                <label className="qh-upload-box" htmlFor="issuePhotoInput">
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
                      Helps the technician come prepared &bull; JPEG, PNG, or WebP (max 5 MB)
                    </div>
                  </div>
                  <input
                    id="issuePhotoInput"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              <div className="qh-guarantee-note">
                <i className="fas fa-shield-halved" style={{ fontSize: '1.15rem', marginTop: '0.1rem', flexShrink: 0 }} />
                <div>
                  <strong>QuickFixHub Guarantee:</strong> All partner visits follow rigorous quality
                  and safety protocols. You only pay after work completion, with transparent pricing
                  and standard service warranty.
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: '1rem' }}>
                <Link to="/bookServiceStep2" className="qh-btn qh-btn-secondary">
                  <i className="fas fa-arrow-left" /> Back to Providers
                </Link>
                <button type="submit" className="qh-btn qh-btn-primary qh-btn-lg" disabled={submitting}>
                  <i className="fas fa-calendar-check" />{' '}
                  {submitting ? 'Booking...' : 'Confirm & Book Appointment'}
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
