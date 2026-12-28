import React from 'react';
import { resolveAssetUrl } from '../services/api';

export default function PhotoPreviewModal({ title, imageUrl, orderId, onClose }) {
  return (
    <div className="qh-modal-backdrop" onClick={onClose}>
      <div
        className="qh-modal"
        style={{ maxWidth: 680 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="qh-modal-header">
          <div>
            <span className="qh-hero-tag" style={{ marginBottom: '0.15rem', fontSize: '0.72rem' }}>
              Order #{orderId}
            </span>
            <h3 className="editorial-heading" style={{ fontSize: '1.3rem' }}>{title}</h3>
          </div>
          <button type="button" className="qh-modal-close" onClick={onClose} aria-label="Close modal">
            <i className="fas fa-xmark" />
          </button>
        </div>
        <div style={{ padding: '1.25rem', background: 'var(--sand-soft)', textAlign: 'center' }}>
          <img
            src={resolveAssetUrl(imageUrl)}
            alt={title}
            style={{
              maxWidth: '100%',
              maxHeight: '68vh',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              objectFit: 'contain',
              background: 'var(--white)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
