import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="qh-footer">
      <div className="qh-footer-inner">
        <div className="qh-footer-grid">
          <div>
            <Link to="/index" className="qh-brand" style={{ marginBottom: '1rem' }}>
              <div className="qh-brand-mark">
                <i className="fas fa-hammer" />
              </div>
              <div>
                <span className="qh-brand-title">QuickFixHub</span>
                <span className="qh-brand-subtitle">Home Services</span>
              </div>
            </Link>
            <p
              style={{
                color: 'var(--muted)',
                fontSize: '0.92rem',
                lineHeight: 1.6,
                maxWidth: '340px',
                marginTop: '0.85rem',
              }}
            >
              Your home. Our expertise. Verified, reliable trade professionals delivered to your
              doorstep with guaranteed craftsmanship and transparent pricing.
            </p>
          </div>

          <div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: 'var(--charcoal)',
                marginBottom: '1.1rem',
              }}
            >
              Customers
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
              <Link to="/bookServiceStep1" className="qh-footer-link">Book a Service</Link>
              <Link to="/userlogin" className="qh-footer-link">Customer Login</Link>
              <Link to="/user_register" className="qh-footer-link">Create Account</Link>
              <Link to="/searchProvider" className="qh-footer-link">Find Providers</Link>
            </div>
          </div>

          <div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: 'var(--charcoal)',
                marginBottom: '1.1rem',
              }}
            >
              Partners
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
              <Link to="/providerLogin" className="qh-footer-link">Provider Login</Link>
              <Link to="/provider_register" className="qh-footer-link">Join as Partner</Link>
              <Link to="/providerDashboard" className="qh-footer-link">Partner Dashboard</Link>
            </div>
          </div>

          <div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: 'var(--charcoal)',
                marginBottom: '1.1rem',
              }}
            >
              Platform
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
              <Link to="/adminLogin" className="qh-footer-link">Admin Console</Link>
              <span style={{ color: 'var(--muted-light)', fontSize: '0.85rem' }}>
                Standard Verified Platform
              </span>
              <span style={{ color: 'var(--sage)', fontSize: '0.85rem', fontWeight: 600 }}>
                <i className="fas fa-shield-halved" /> 100% Quality Guarantee
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '1.75rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.85rem',
            color: 'var(--muted)',
          }}
        >
          <div>
            &copy; {new Date().getFullYear()} QuickFixHub. Crafted with Warm Editorial Standards.
            All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Privacy</span>
            <span>Terms of Service</span>
            <span>Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
