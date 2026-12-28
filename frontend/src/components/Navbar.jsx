import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar({
  brandTo = '/index',
  subtitle = 'Home Services',
  isAdmin = false,
  centerLinks = null,
  actions = null,
}) {
  return (
    <header
      className="qh-navbar"
      style={isAdmin ? { borderBottom: '2px solid var(--border)' } : undefined}
    >
      <div className="qh-navbar-inner">
        <Link to={brandTo} className="qh-brand">
          <div
            className="qh-brand-mark"
            style={isAdmin ? { background: 'var(--charcoal)' } : undefined}
          >
            <i className={`fas ${isAdmin ? 'fa-shield-halved' : 'fa-hammer'}`} />
          </div>
          <div>
            <span className="qh-brand-title">QuickFixHub</span>
            <span className="qh-brand-subtitle">{subtitle}</span>
          </div>
        </Link>

        {centerLinks && <ul className="qh-nav-menu">{centerLinks}</ul>}

        <div className="qh-nav-actions">{actions}</div>
      </div>
    </header>
  );
}
