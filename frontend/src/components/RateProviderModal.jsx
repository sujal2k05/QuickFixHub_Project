import React, { useState } from 'react';
import StarRating from './StarRating';
import { api } from '../services/api';

export default function RateProviderModal({ order, existingRating, onClose, onSaved }) {
  const [stars, setStars] = useState(existingRating?.stars || 0);
  const [review, setReview] = useState(existingRating?.review || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (stars < 1 || stars > 5) {
      setError('Please select a rating from 1 to 5 stars.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitRating({
        orderId: order.id,
        stars,
        review,
      });
      onSaved(res);
    } catch (err) {
      setError(err.message || 'Unable to submit rating. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="qh-modal-backdrop" onClick={onClose}>
      <div className="qh-modal" onClick={(e) => e.stopPropagation()}>
        <div className="qh-modal-header">
          <div>
            <span className="qh-hero-tag" style={{ marginBottom: '0.15rem', fontSize: '0.72rem' }}>
              Service Feedback
            </span>
            <h3 className="editorial-heading" style={{ fontSize: '1.35rem' }}>
              {existingRating ? 'Update Your Rating' : 'Rate Your Provider'}
            </h3>
          </div>
          <button
            type="button"
            className="qh-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <i className="fas fa-xmark" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="qh-card-body">
            <div
              style={{
                background: 'var(--sand-soft)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '0.9rem 1.1rem',
                marginBottom: '1.35rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--terracotta)',
                  color: 'var(--white)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {(order.serviceProviderName || 'P').charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--charcoal)', fontSize: '0.98rem' }}>
                  {order.serviceProviderName || 'Service Partner'}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                  Order #{order.id} &bull; {order.serviceTitle}
                </div>
              </div>
            </div>

            {error && (
              <div className="qh-alert qh-alert-error" style={{ marginBottom: '1.1rem' }}>
                <i className="fas fa-circle-exclamation" />
                <div>{error}</div>
              </div>
            )}

            <div className="qh-form-group">
              <label className="qh-label">Your Rating *</label>
              <StarRating value={stars} onChange={setStars} />
            </div>

            <div className="qh-form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="review" className="qh-label">Review Comment (Optional)</label>
              <textarea
                id="review"
                className="qh-textarea no-icon"
                rows={3}
                maxLength={1000}
                placeholder="Share how the service went — punctuality, quality of work, pricing..."
                value={review}
                onChange={(e) => setReview(e.target.value)}
              />
            </div>
          </div>

          <div className="qh-card-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="qh-btn qh-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="qh-btn qh-btn-primary" disabled={submitting}>
              <i className="fas fa-star" />{' '}
              {submitting ? 'Saving...' : existingRating ? 'Update Rating' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
