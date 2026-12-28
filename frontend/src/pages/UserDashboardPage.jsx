import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UserDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, logout } = useAuth();
  const [data, setData] = useState({
    name: session.name || 'Homeowner',
    pendingCount: 0,
    approvedCount: 0,
    completedCount: 0,
    disapprovedCount: 0,
    totalCount: 0,
    recentOrders: [],
  });
  const [successMessage] = useState(location.state?.successMessage || '');

  useEffect(() => {
    api.getUserDashboard()
      .then((res) => setData(res))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/index');
  };

  const displayName = data.name || session.name || 'Homeowner';

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/userDashboard"
        subtitle="Home Services"
        actions={
          <>
            <div className="qh-user-badge">
              <div className="qh-avatar">{displayName.charAt(0).toUpperCase()}</div>
              <span>{displayName}</span>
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
            <ul className="qh-sidebar-nav">
              <li className="qh-sidebar-heading">Navigation</li>
              <li>
                <Link to="/userDashboard" className="qh-sidebar-link active">
                  <i className="fas fa-grip" /> Overview
                </Link>
              </li>
              <li>
                <Link to="/bookServiceStep1" className="qh-sidebar-link">
                  <i className="fas fa-calendar-plus" /> Book New Service
                </Link>
              </li>
              <li>
                <Link to="/searchProvider" className="qh-sidebar-link">
                  <i className="fas fa-magnifying-glass" /> Find Providers
                </Link>
              </li>

              <li className="qh-sidebar-heading">Service Requests</li>
              <li>
                <Link to="/pending" className="qh-sidebar-link">
                  <i className="fas fa-hourglass-half" /> Pending Orders
                  {data.pendingCount > 0 && (
                    <span className="qh-badge qh-badge-amber" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      {data.pendingCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link to="/approved" className="qh-sidebar-link">
                  <i className="fas fa-circle-check" /> Confirmed Orders
                  {data.approvedCount > 0 && (
                    <span className="qh-badge qh-badge-sage" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      {data.approvedCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link to="/completed" className="qh-sidebar-link">
                  <i className="fas fa-check-double" /> Completed Orders
                  {data.completedCount > 0 && (
                    <span className="qh-badge qh-badge-completed" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      {data.completedCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link to="/disapproved" className="qh-sidebar-link">
                  <i className="fas fa-circle-xmark" /> Declined Orders
                  {data.disapprovedCount > 0 && (
                    <span className="qh-badge qh-badge-brick" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      {data.disapprovedCount}
                    </span>
                  )}
                </Link>
              </li>
            </ul>
          </div>

          <div style={{ background: 'var(--sand-soft)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.15rem', marginTop: '2rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--charcoal)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <i className="fas fa-shield-halved" style={{ color: 'var(--sage)' }} /> Quality Promise
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.5 }}>
              Transparent billing with certified background-checked technicians.
            </div>
          </div>
        </aside>

        <main className="qh-dashboard-content">
          {successMessage && (
            <div className="qh-alert qh-alert-success">
              <i className="fas fa-circle-check" style={{ fontSize: '1.25rem' }} />
              <div style={{ fontWeight: 600 }}>{successMessage}</div>
            </div>
          )}

          <section className="qh-hero-banner">
            <div className="qh-hero-tag">
              <i className="fas fa-house" /> Customer Portal
            </div>
            <h1 className="qh-hero-title">Welcome back, {displayName}</h1>
            <p className="qh-hero-desc">
              Book trusted professionals for plumbing, electrical, carpentry, or appliance repairs in
              3 quick steps. Track ongoing appointments and past job history below.
            </p>
            <div style={{ marginTop: '1.75rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/bookServiceStep1" className="qh-btn qh-btn-primary qh-btn-lg">
                <i className="fas fa-plus" /> Book a Service
              </Link>
              <Link to="/pending" className="qh-btn qh-btn-secondary qh-btn-lg">
                <i className="fas fa-clock" /> Track Active Requests ({data.pendingCount})
              </Link>
            </div>
          </section>

          <div className="qh-stats-grid">
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-amber"><i className="fas fa-hourglass-half" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: 'var(--amber)' }}>{data.pendingCount}</div>
                <div className="qh-stat-label">Pending Confirmation</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-sage"><i className="fas fa-circle-check" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: 'var(--sage-dark)' }}>{data.approvedCount}</div>
                <div className="qh-stat-label">Confirmed Appointments</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon" style={{ background: '#E6F2EF', color: '#23473D' }}><i className="fas fa-check-double" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: '#23473D' }}>{data.completedCount || 0}</div>
                <div className="qh-stat-label">Completed Services</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-terracotta"><i className="fas fa-clipboard-check" /></div>
              <div>
                <div className="qh-stat-value">{data.totalCount}</div>
                <div className="qh-stat-label">Total Bookings Placed</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-sand"><i className="fas fa-shield-heart" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: 'var(--brick)' }}>{data.disapprovedCount}</div>
                <div className="qh-stat-label">Declined / Cancelled</div>
              </div>
            </div>
          </div>

          <div style={{ margin: '2.5rem 0 1.25rem 0' }}>
            <h2 style={{ fontSize: '1.65rem', color: 'var(--charcoal)' }}>Manage Bookings</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              Review request approvals and communicate with technicians
            </p>
          </div>

          <div className="qh-nav-grid">
            <Link to="/bookServiceStep1" className="qh-nav-card">
              <div className="qh-nav-card-icon" style={{ background: 'var(--terracotta-light)', color: 'var(--terracotta)' }}>
                <i className="fas fa-calendar-plus" />
              </div>
              <h3 className="qh-nav-card-title">Schedule a Service</h3>
              <p className="qh-nav-card-desc">
                Search by service category and pincode to discover certified professionals near your doorstep.
              </p>
              <div className="qh-nav-card-action">
                <span>Start Booking</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/pending" className="qh-nav-card active-amber">
              <div className="qh-nav-card-icon" style={{ background: 'var(--amber-light)', color: 'var(--amber)' }}>
                <i className="fas fa-hourglass-half" />
              </div>
              <h3 className="qh-nav-card-title">Pending Requests ({data.pendingCount})</h3>
              <p className="qh-nav-card-desc">
                Orders currently awaiting response and schedule confirmation from your selected service partner.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--amber)' }}>
                <span>View Pending Orders</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/approved" className="qh-nav-card active-sage">
              <div className="qh-nav-card-icon" style={{ background: 'var(--sage-light)', color: 'var(--sage)' }}>
                <i className="fas fa-circle-check" />
              </div>
              <h3 className="qh-nav-card-title">Confirmed Orders ({data.approvedCount})</h3>
              <p className="qh-nav-card-desc">
                Accepted appointments with provider contact numbers, designated arrival dates, and work details.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--sage)' }}>
                <span>View Confirmed Orders</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/completed" className="qh-nav-card active-sage">
              <div className="qh-nav-card-icon" style={{ background: '#E6F2EF', color: '#23473D' }}>
                <i className="fas fa-check-double" />
              </div>
              <h3 className="qh-nav-card-title">Completed Orders ({data.completedCount || 0})</h3>
              <p className="qh-nav-card-desc">
                Finished jobs completed by your technicians. Rate your provider and review past service history.
              </p>
              <div className="qh-nav-card-action" style={{ color: '#23473D' }}>
                <span>View Completed Orders</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/disapproved" className="qh-nav-card active-brick">
              <div className="qh-nav-card-icon" style={{ background: 'var(--brick-light)', color: 'var(--brick)' }}>
                <i className="fas fa-circle-xmark" />
              </div>
              <h3 className="qh-nav-card-title">Declined Orders ({data.disapprovedCount})</h3>
              <p className="qh-nav-card-desc">
                Orders that were declined by the technician. Easily re-book with another available provider.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--brick)' }}>
                <span>View Declined Orders</span><i className="fas fa-arrow-right" />
              </div>
            </Link>
          </div>

          {data.recentOrders && data.recentOrders.length > 0 && (
            <div style={{ marginTop: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div>
                  <h2 className="editorial-heading" style={{ fontSize: '1.45rem' }}>Recent Service Activity</h2>
                  <p className="text-muted" style={{ fontSize: '0.88rem' }}>Your most recent appointments and requests</p>
                </div>
              </div>

              <div className="qh-card">
                <div className="qh-table-container">
                  <table className="qh-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Service</th>
                        <th>Assigned Specialist</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td><strong>#{ord.id}</strong></td>
                          <td><span style={{ fontWeight: 600 }}>{ord.serviceTitle}</span></td>
                          <td><span style={{ color: 'var(--charcoal)', fontWeight: 500 }}>{ord.serviceProviderName || 'Assigned Partner'}</span></td>
                          <td><span style={{ fontSize: '0.88rem' }}>{ord.date}</span></td>
                          <td><span style={{ fontSize: '0.88rem' }}>{ord.time}</span></td>
                          <td><StatusBadge status={ord.status} mode="customer" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: '3.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--charcoal)', marginBottom: '0.5rem' }}>
              Browse Services by Trade
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              Quickly launch a request in your preferred category
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {[
                { label: 'Plumbing', icon: 'fa-faucet-drip', color: 'var(--terracotta)' },
                { label: 'Electrical', icon: 'fa-bolt', color: 'var(--amber)' },
                { label: 'Carpentry', icon: 'fa-hammer', color: 'var(--sand)' },
                { label: 'Painting', icon: 'fa-paint-roller', color: 'var(--sage)' },
                { label: 'Cleaning', icon: 'fa-broom', color: 'var(--terracotta)' },
                { label: 'Appliance Repair', icon: 'fa-wrench', color: 'var(--charcoal)' },
              ].map((cat) => (
                <Link
                  key={cat.label}
                  to="/bookServiceStep1"
                  state={{ category: cat.label }}
                  className="qh-btn qh-btn-secondary qh-btn-sm"
                >
                  <i className={`fas ${cat.icon}`} style={{ color: cat.color }} /> {cat.label}
                </Link>
              ))}
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
