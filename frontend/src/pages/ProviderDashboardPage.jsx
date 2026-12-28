import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StarRating from '../components/StarRating';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProviderDashboardPage() {
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const [data, setData] = useState({
    name: session.name || 'Service Partner',
    category: 'Verified Professional',
    status: 'Approved & Active',
    todayOrdersCount: 0,
    weekOrdersCount: 0,
    completedOrdersCount: 0,
    allProviderOrdersCount: 0,
  });
  const [ratingInfo, setRatingInfo] = useState({
    averageRating: 0,
    ratingCount: 0,
    ratings: [],
  });

  useEffect(() => {
    api.getProviderDashboard()
      .then((res) => setData(res))
      .catch(() => {});
    api.getMyProviderRatings()
      .then((res) => setRatingInfo(res))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/index');
  };

  const displayName = data.name || session.name || 'Service Partner';

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/providerDashboard"
        subtitle="Partner Operations"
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
            <span className="qh-sidebar-heading">Partner Console</span>
            <ul className="qh-sidebar-nav">
              <li>
                <Link to="/providerDashboard" className="qh-sidebar-link active">
                  <i className="fas fa-chart-pie" /><span>Overview</span>
                </Link>
              </li>
              <li>
                <Link to="/providerOrdersToday" className="qh-sidebar-link">
                  <i className="fas fa-calendar-day" /><span>Today&apos;s Jobs</span>
                  {data.todayOrdersCount > 0 && (
                    <span className="qh-badge qh-badge-sage" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      {data.todayOrdersCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link to="/providerOrders" className="qh-sidebar-link">
                  <i className="fas fa-list-check" /><span>All Requests</span>
                  {data.allProviderOrdersCount > 0 && (
                    <span className="qh-badge qh-badge-sand" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      {data.allProviderOrdersCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link to="/providerOrdersLast7Days" className="qh-sidebar-link">
                  <i className="fas fa-calendar-week" /><span>7-Day Schedule</span>
                  {data.weekOrdersCount > 0 && (
                    <span className="qh-badge qh-badge-amber" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      {data.weekOrdersCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link to="/providerOrders?status=completed" className="qh-sidebar-link">
                  <i className="fas fa-check-double" /><span>Completed Jobs</span>
                  {data.completedOrdersCount > 0 && (
                    <span className="qh-badge qh-badge-completed" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      {data.completedOrdersCount}
                    </span>
                  )}
                </Link>
              </li>
            </ul>

            <span className="qh-sidebar-heading" style={{ marginTop: '2rem' }}>Quick Portals</span>
            <ul className="qh-sidebar-nav">
              <li>
                <Link to="/index" className="qh-sidebar-link">
                  <i className="fas fa-home" /><span>Platform Home</span>
                </Link>
              </li>
            </ul>
          </div>

          <div style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.4 }}>
              Specialization: <strong>{data.category}</strong>
              <br />
              Status:{' '}
              <span className="qh-badge qh-badge-sage" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
                {data.status}
              </span>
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
            <span className="qh-hero-tag">{data.category} Operations</span>
            <h1 className="qh-hero-title">Welcome, {displayName}</h1>
            <p className="qh-hero-desc">
              Manage incoming service requests, check today&apos;s appointment itinerary, coordinate
              customer logistics, and uphold our 5-star service standard.
            </p>
            <div style={{ marginTop: '1.75rem', display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/providerOrdersToday" className="qh-btn qh-btn-primary">
                <i className="fas fa-calendar-day" /> View Today&apos;s Appointments ({data.todayOrdersCount})
              </Link>
              <Link to="/providerOrders" className="qh-btn qh-btn-secondary">
                <i className="fas fa-list-check" /> All Assigned Orders ({data.allProviderOrdersCount})
              </Link>
            </div>
          </section>

          <div className="qh-stats-grid">
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-terracotta"><i className="fas fa-calendar-day" /></div>
              <div>
                <div className="qh-stat-value">{data.todayOrdersCount}</div>
                <div className="qh-stat-label">Today&apos;s Scheduled Jobs</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-sand"><i className="fas fa-calendar-week" /></div>
              <div>
                <div className="qh-stat-value">{data.weekOrdersCount}</div>
                <div className="qh-stat-label">Past 7-Day Completed Orders</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-sage"><i className="fas fa-check-double" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: '#23473D' }}>{data.completedOrdersCount || 0}</div>
                <div className="qh-stat-label">Completed Jobs</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-sand"><i className="fas fa-circle-check" /></div>
              <div>
                <div className="qh-stat-value">{data.allProviderOrdersCount}</div>
                <div className="qh-stat-label">Total Assigned Bookings</div>
              </div>
            </div>
            <div className="qh-stat-card">
              <div className="qh-stat-icon icon-amber"><i className="fas fa-star" /></div>
              <div>
                <div className="qh-stat-value" style={{ color: 'var(--amber)' }}>
                  {ratingInfo.ratingCount > 0 ? `${Number(ratingInfo.averageRating).toFixed(1)} / 5` : 'New'}
                </div>
                <div className="qh-stat-label">
                  {ratingInfo.ratingCount > 0
                    ? `Average Rating (${ratingInfo.ratingCount} review${ratingInfo.ratingCount === 1 ? '' : 's'})`
                    : 'Customer Rating'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <h2 className="editorial-heading" style={{ fontSize: '1.45rem' }}>
              Job Management &amp; Queues
            </h2>
            <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>
              Select an action portal to view or update status
            </p>
          </div>

          <div className="qh-nav-grid">
            <Link to="/providerOrders" className="qh-nav-card">
              <div className="qh-nav-card-icon" style={{ background: 'var(--terracotta-light)', color: 'var(--terracotta)' }}>
                <i className="fas fa-clipboard-list" />
              </div>
              <h3 className="qh-nav-card-title">All Assigned Orders ({data.allProviderOrdersCount})</h3>
              <p className="qh-nav-card-desc">
                Review full history of customer service bookings assigned to your business.
              </p>
              <div className="qh-nav-card-action">
                <span>Open Orders Log</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/providerOrdersToday" className="qh-nav-card active-sage">
              <div className="qh-nav-card-icon" style={{ background: 'var(--sage-light)', color: 'var(--sage-dark)' }}>
                <i className="fas fa-calendar-check" />
              </div>
              <h3 className="qh-nav-card-title">Today&apos;s Appointments ({data.todayOrdersCount})</h3>
              <p className="qh-nav-card-desc">
                Check your jobs for today, customer addresses, contact numbers, and update status.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--sage-dark)' }}>
                <span>View Today&apos;s Schedule</span><i className="fas fa-arrow-right" />
              </div>
            </Link>

            <Link to="/providerOrdersLast7Days" className="qh-nav-card active-amber">
              <div className="qh-nav-card-icon" style={{ background: 'var(--amber-light)', color: 'var(--amber)' }}>
                <i className="fas fa-calendar-days" />
              </div>
              <h3 className="qh-nav-card-title">Past 7-Day Orders ({data.weekOrdersCount})</h3>
              <p className="qh-nav-card-desc">
                Preview jobs completed or scheduled over the 7-day period to organize logistics.
              </p>
              <div className="qh-nav-card-action" style={{ color: 'var(--amber)' }}>
                <span>View 7-Day Timeline</span><i className="fas fa-arrow-right" />
              </div>
            </Link>
          </div>

          <div style={{ marginTop: '2.5rem' }}>
            <div style={{ marginBottom: '1.25rem' }}>
              <h2 className="editorial-heading" style={{ fontSize: '1.45rem' }}>
                Customer Ratings &amp; Reviews
              </h2>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>
                Feedback submitted by homeowners for your confirmed bookings
              </p>
            </div>

            <div className="qh-card">
              {ratingInfo.ratings && ratingInfo.ratings.length > 0 ? (
                ratingInfo.ratings.slice(0, 6).map((rev) => (
                  <div className="qh-review-item" key={rev.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <span style={{ fontWeight: 700, color: 'var(--charcoal)' }}>
                          {rev.userName || 'Customer'}
                        </span>
                        <StarRating value={rev.stars} />
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                        Order #{rev.orderId} &bull; {rev.createdAt}
                      </span>
                    </div>
                    {rev.review ? (
                      <p style={{ fontSize: '0.9rem', color: 'var(--charcoal)', lineHeight: 1.55 }}>
                        &ldquo;{rev.review}&rdquo;
                      </p>
                    ) : (
                      <p className="text-muted" style={{ fontSize: '0.85rem', fontStyle: 'italic' }}>
                        No written comment provided.
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="qh-empty-state" style={{ padding: '2.75rem 1.5rem' }}>
                  <i className="far fa-star qh-empty-icon" style={{ fontSize: '2.5rem' }} />
                  <h3 className="qh-empty-title">No Reviews Yet</h3>
                  <p className="qh-empty-desc" style={{ marginBottom: 0 }}>
                    Once customers rate their confirmed bookings with you, their feedback will
                    appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
