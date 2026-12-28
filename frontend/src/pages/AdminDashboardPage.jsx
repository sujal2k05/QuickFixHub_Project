import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const [stats, setStats] = useState({
    pendingPartners: 0,
    approvedPartners: 0,
    disapprovedPartners: 0,
    totalUsers: 0,
    totalOrders: 0,
  });

  useEffect(() => {
    api.getAdminDashboard()
      .then((res) => setStats(res))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/index');
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/admindashboard"
        subtitle="Platform Administration"
        isAdmin
        actions={
          <>
            <div className="qh-user-badge">
              <div className="qh-avatar" style={{ background: 'var(--charcoal)' }}>
                <i className="fas fa-user-shield" style={{ fontSize: '0.75rem' }} />
              </div>
              <span>{session.admin || 'Administrator'}</span>
            </div>
            <button type="button" onClick={handleLogout} className="qh-btn qh-btn-secondary qh-btn-sm">
              <i className="fas fa-arrow-right-from-bracket" /> Sign Out
            </button>
          </>
        }
      />

      <div className="qh-dashboard-shell">
        <aside className="qh-sidebar">
          <div>
            <span className="qh-sidebar-heading">Administration</span>
            <ul className="qh-sidebar-nav">
              <li>
                <Link to="/admindashboard" className="qh-sidebar-link active">
                  <i className="fas fa-gauge" /><span>Overview</span>
                </Link>
              </li>
              <li>
                <Link to="/viewAllProviders" className="qh-sidebar-link">
                  <i className="fas fa-clock-rotate-left" /><span>Pending Partners</span>
                  <span className="qh-badge qh-badge-amber" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                    {stats.pendingPartners}
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/viewApprovedProviders" className="qh-sidebar-link">
                  <i className="fas fa-certificate" /><span>Approved Partners</span>
                  <span className="qh-badge qh-badge-sage" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                    {stats.approvedPartners}
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/disapprovedProvider" className="qh-sidebar-link">
                  <i className="fas fa-ban" /><span>Disapproved Partners</span>
                  <span className="qh-badge qh-badge-brick" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                    {stats.disapprovedPartners}
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/viewUsers" className="qh-sidebar-link">
                  <i className="fas fa-users" /><span>Customer Directory</span>
                  <span className="qh-badge qh-badge-sand" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                    {stats.totalUsers}
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/viewApproveOrder" className="qh-sidebar-link">
                  <i className="fas fa-clipboard-check" /><span>Order Analytics</span>
                  <span className="qh-badge qh-badge-sand" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                    {stats.totalOrders}
                  </span>
                </Link>
              </li>
            </ul>

            <span className="qh-sidebar-heading" style={{ marginTop: '2rem' }}>Portals</span>
            <ul className="qh-sidebar-nav">
              <li>
                <Link to="/index" className="qh-sidebar-link">
                  <i className="fas fa-house" /><span>Platform Home</span>
                </Link>
              </li>
            </ul>
          </div>

          <div style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.4 }}>
              Admin Session &bull; {stats.totalOrders} Total Service Orders
            </div>
            <button
              type="button" onClick={handleLogout}
              className="qh-btn qh-btn-secondary qh-btn-sm qh-btn-full" style={{ marginTop: '0.75rem' }}
            >
              <i className="fas fa-power-off" /> Logout
            </button>
          </div>
        </aside>

        <main className="qh-dashboard-content">
          <section className="qh-hero-banner">
            <span className="qh-hero-tag">Live Platform Analytics</span>
            <h1 className="qh-hero-title">Administration Console</h1>
            <p className="qh-hero-desc">
              Review incoming partner onboarding verifications, manage registered customer records,
              monitor active service fulfillment, and enforce quality standards across all
              territories.
            </p>
          </section>

          <div className="qh-stats-grid">
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-amber"><i className="fas fa-user-clock" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: 'var(--amber)' }}>{stats.pendingPartners}</div>
                <div className="qh-stat-label">Pending Partner Applications</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-sage"><i className="fas fa-user-check" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: 'var(--sage-dark)' }}>{stats.approvedPartners}</div>
                <div className="qh-stat-label">Active Approved Partners</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-sand"><i className="fas fa-users" /></div>
              <div>
                <div className="qh-stat-value">{stats.totalUsers}</div>
                <div className="qh-stat-label">Registered Customers</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-brick"><i className="fas fa-user-xmark" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: 'var(--brick)' }}>{stats.disapprovedPartners}</div>
                <div className="qh-stat-label">Disapproved Applications</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <h2 className="editorial-heading" style={{ fontSize: '1.45rem' }}>
              Administration Portals
            </h2>
            <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>
              Manage platform entities, verify partner credentials, and inspect user accounts
            </p>
          </div>

          <div className="qh-nav-grid">
            <Link to="/viewAllProviders" className="qh-nav-card active-amber">
              <div className="qh-nav-card-icon" style={{ background: 'var(--amber-light)', color: 'var(--amber)' }}>
                <i className="fas fa-clock-rotate-left" />
              </div>
              <h3 className="qh-nav-card-title">Pending Partner Approvals ({stats.pendingPartners})</h3>
              <p className="qh-nav-card-desc">
                Review new craftsperson registrations and approve or decline based on qualifications.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--amber)' }}>
                <span>Review Pending List</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/viewApprovedProviders" className="qh-nav-card active-sage">
              <div className="qh-nav-card-icon" style={{ background: 'var(--sage-light)', color: 'var(--sage-dark)' }}>
                <i className="fas fa-certificate" />
              </div>
              <h3 className="qh-nav-card-title">Approved Service Partners ({stats.approvedPartners})</h3>
              <p className="qh-nav-card-desc">
                View all verified active professionals currently accepting customer requests across all areas.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--sage-dark)' }}>
                <span>Manage Approved Directory</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/disapprovedProvider" className="qh-nav-card active-brick">
              <div className="qh-nav-card-icon" style={{ background: 'var(--brick-light)', color: 'var(--brick)' }}>
                <i className="fas fa-ban" />
              </div>
              <h3 className="qh-nav-card-title">Disapproved Partners ({stats.disapprovedPartners})</h3>
              <p className="qh-nav-card-desc">
                Audit declined applicants, review rejection compliance, or reinstate eligibility.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--brick)' }}>
                <span>View Disapproved</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/viewUsers" className="qh-nav-card">
              <div className="qh-nav-card-icon" style={{ background: 'var(--sand-soft)', color: 'var(--charcoal)' }}>
                <i className="fas fa-users-gear" />
              </div>
              <h3 className="qh-nav-card-title">Registered Customer Base ({stats.totalUsers})</h3>
              <p className="qh-nav-card-desc">
                Access registered customer accounts, contact numbers, addresses, and user profiles.
              </p>
              <div className="qh-nav-card-action">
                <span>Browse Customer Directory</span><i className="fas fa-arrow-right" />
              </div>
            </Link>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
