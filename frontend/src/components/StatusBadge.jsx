import React from 'react';

export default function StatusBadge({ status, mode = 'order' }) {
  const st = (status || 'pending').toLowerCase();

  if (st === 'completed') {
    return (
      <span className="qh-badge qh-badge-completed">
        <i className="fas fa-check-double" /> Completed
      </span>
    );
  }
  if (st === 'approved') {
    return (
      <span className="qh-badge qh-badge-sage">
        <i className="fas fa-check-circle" />{' '}
        {mode === 'customer' ? 'Confirmed' : 'Approved'}
      </span>
    );
  }
  if (st === 'disapproved' || st === 'rejected') {
    return (
      <span className="qh-badge qh-badge-brick">
        <i className="fas fa-times-circle" />{' '}
        {mode === 'customer' ? 'Declined' : 'Disapproved'}
      </span>
    );
  }
  return (
    <span className="qh-badge qh-badge-amber">
      <i className="fas fa-hourglass-half" /> Pending
    </span>
  );
}
