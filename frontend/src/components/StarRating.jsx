import React, { useState } from 'react';

const LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export default function StarRating({
  value = 0,
  onChange = null,
  size = 'sm',
  showValue = false,
  count = null,
}) {
  const [hovered, setHovered] = useState(0);
  const interactive = typeof onChange === 'function';
  const activeValue = interactive ? hovered || value : value;

  if (interactive) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        <div
          className="qh-stars"
          onMouseLeave={() => setHovered(0)}
          role="radiogroup"
          aria-label="Star rating"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`qh-star-btn ${star <= activeValue ? 'filled' : ''}`}
              onMouseEnter={() => setHovered(star)}
              onClick={() => onChange(star)}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              aria-checked={value === star}
              role="radio"
            >
              <i className={`${star <= activeValue ? 'fas' : 'far'} fa-star`} />
            </button>
          ))}
        </div>
        <div style={{ fontSize: '0.85rem', color: activeValue ? 'var(--amber)' : 'var(--muted)', fontWeight: 600 }}>
          {activeValue ? `${activeValue} / 5 — ${LABELS[activeValue]}` : 'Tap a star to rate'}
        </div>
      </div>
    );
  }

  const fontSize = size === 'lg' ? '1.05rem' : '0.82rem';
  return (
    <span className="qh-stars" style={{ fontSize }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const icon =
          value >= star
            ? 'fas fa-star'
            : value >= star - 0.5
            ? 'fas fa-star-half-stroke'
            : 'far fa-star';
        return (
          <i
            key={star}
            className={icon}
            style={{ color: value >= star - 0.5 ? 'var(--amber)' : 'var(--sand)' }}
          />
        );
      })}
      {showValue && (
        <span style={{ color: 'var(--charcoal)', fontWeight: 700, marginLeft: '0.3rem' }}>
          {Number(value).toFixed(1)}
        </span>
      )}
      {count !== null && (
        <span style={{ color: 'var(--muted)', fontWeight: 500, marginLeft: '0.15rem' }}>
          ({count})
        </span>
      )}
    </span>
  );
}
