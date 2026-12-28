import React, { useState } from 'react';
import { api } from '../services/api';

export default function CompleteTaskModal({ order, onClose, onCompleted }) {
  const [serviceCharge, setServiceCharge] = useState(
    order.serviceCharge != null ? String(order.serviceCharge) : ''
  );
  const [invoiceNotes, setInvoiceNotes] = useState(order.invoiceNotes || '');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setError('');
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let updatedOrder = null;
      if (photoFile) {
        updatedOrder = await api.uploadCompletionPhoto(order.id, photoFile);
      }
      updatedOrder = await api.updateOrderStatus(order.id, 'completed', {
        serviceCharge: serviceCharge.trim() !== '' ? Number(serviceCharge) : 0,
        invoiceNotes,
      });
      onCompleted(updatedOrder);
    } catch (err) {
      setError(err.message || 'Could not mark task as completed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="qh-modal-backdrop" onClick={onClose}>
      <div className="qh-modal" onClick={(e) => e.stopPropagation()}>
        <div className="qh-modal-header">
          <div>
            <span className="qh-hero-tag" style={{ marginBottom: '0.15rem', fontSize: '0.72rem', color: '#23473D' }}>
              Finish Job &amp; Invoice
            </span>
            <h3 className="editorial-heading" style={{ fontSize: '1.35rem' }}>
              Complete Order #{order.id}
            </h3>
          </div>
          <button type="button" className="qh-modal-close" onClick={onClose} aria-label="Close modal">
            <i className="fas fa-xmark" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="qh-card-body">
            <div style={{ background: 'var(--sand-soft)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1.05rem', marginBottom: '1.25rem' }}>
              <div style={{ fontWeight: 700, color: 'var(--charcoal)', fontSize: '0.96rem' }}>
                {order.serviceTitle}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '0.15rem' }}>
                Customer: {order.userName} &bull; {order.date} at {order.time}
              </div>
            </div>

            {error && (
              <div className="qh-alert qh-alert-error" style={{ marginBottom: '1.1rem' }}>
                <i className="fas fa-circle-exclamation" />
                <div>{error}</div>
              </div>
            )}

            <div className="qh-form-group">
              <label htmlFor="serviceCharge" className="qh-label">Final Service Charge (₹)</label>
              <div className="qh-input-wrap">
                <i className="fas fa-indian-rupee-sign qh-input-icon" />
                <input
                  type="number"
                  id="serviceCharge"
                  className="qh-input"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 650"
                  value={serviceCharge}
                  onChange={(e) => setServiceCharge(e.target.value)}
                />
              </div>
            </div>

            <div className="qh-form-group">
              <label htmlFor="invoiceNotes" className="qh-label">
                Work Summary / Invoice Notes (Optional)
              </label>
              <textarea
                id="invoiceNotes"
                className="qh-textarea no-icon"
                rows={3}
                maxLength={1000}
                placeholder="Parts replaced, work completed, or warranty note for the PDF invoice..."
                value={invoiceNotes}
                onChange={(e) => setInvoiceNotes(e.target.value)}
              />
            </div>

            <div className="qh-form-group" style={{ marginBottom: 0 }}>
              <label className="qh-label">Completion Photo — After Work (Optional)</label>
              <label className="qh-upload-box" htmlFor="completionPhotoInput">
                {photoPreview ? (
                  <img src={photoPreview} alt="Completion preview" className="qh-upload-preview" />
                ) : (
                  <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', background: '#E6F2EF', color: '#23473D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', flexShrink: 0 }}>
                    <i className="fas fa-camera" />
                  </div>
                )}
                <div style={{ fontSize: '0.85rem' }}>
                  <div style={{ fontWeight: 600, color: 'var(--charcoal)' }}>
                    {photoFile ? photoFile.name : 'Upload proof of completion'}
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
                    JPEG, PNG, or WebP &bull; Max 5 MB
                  </div>
                </div>
                <input
                  id="completionPhotoInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>

          <div className="qh-card-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="qh-btn qh-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="qh-btn qh-btn-completed" disabled={submitting}>
              <i className="fas fa-check-double" />{' '}
              {submitting ? 'Completing...' : 'Complete Task & Save Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
