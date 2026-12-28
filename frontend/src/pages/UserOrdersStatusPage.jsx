import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';
import RateProviderModal from '../components/RateProviderModal';
import PhotoPreviewModal from '../components/PhotoPreviewModal';
import InvoiceModal from '../components/InvoiceModal';
import { api } from '../services/api';

const CONFIG = {
  pending: {
    tag: 'Awaiting Acceptance',
    tagColor: undefined,
    title: 'Pending Service Requests',
    desc: 'Service bookings waiting for assigned craftspeople to review and confirm',
    ctaLabel: 'Request New Service',
    ctaIcon: 'fa-calendar-plus',
    cardIcon: 'fa-clock',
    cardColor: 'var(--amber)',
    cardTitle: 'Active Queue',
    cardNote: 'Updates reflect immediately when partner confirms',
    emptyIcon: 'fa-inbox',
    emptyTitle: 'No Pending Requests',
    emptyDesc: 'You do not currently have any service orders awaiting technician confirmation.',
    showRebook: false,
    avatarBg: 'var(--sand-soft)',
    avatarColor: 'var(--terracotta)',
    avatarBorder: 'var(--border)',
    telLink: false,
  },
  approved: {
    tag: 'Confirmed Bookings',
    tagColor: 'var(--sage)',
    title: 'Scheduled Appointments',
    desc: 'Service visits officially confirmed by your certified craftsperson',
    ctaLabel: 'Request New Service',
    ctaIcon: 'fa-calendar-plus',
    cardIcon: 'fa-circle-check',
    cardColor: 'var(--sage)',
    cardTitle: 'Upcoming Visits',
    cardNote: 'Technicians will arrive at the scheduled time slot',
    emptyIcon: 'fa-calendar-check',
    emptyTitle: 'No Confirmed Orders Yet',
    emptyDesc: 'Once your service provider accepts your appointment request, it will appear here with direct contact details.',
    showRebook: false,
    avatarBg: 'var(--sage-light)',
    avatarColor: 'var(--sage-dark)',
    avatarBorder: 'rgba(132, 144, 120, 0.3)',
    telLink: true,
  },
  completed: {
    tag: 'Finished Work',
    tagColor: '#23473D',
    title: 'Completed Services',
    desc: 'Jobs marked as completed by your assigned service partner',
    ctaLabel: 'Book Another Service',
    ctaIcon: 'fa-calendar-plus',
    cardIcon: 'fa-check-double',
    cardColor: '#2F5D50',
    cardTitle: 'Completed History',
    cardNote: 'Share a star rating to help other homeowners choose great partners',
    emptyIcon: 'fa-clipboard-check',
    emptyTitle: 'No Completed Services Yet',
    emptyDesc: 'Once your technician completes a job and marks it done, it will appear here.',
    showRebook: false,
    avatarBg: '#E6F2EF',
    avatarColor: '#23473D',
    avatarBorder: 'rgba(47, 93, 80, 0.3)',
    telLink: true,
  },
  disapproved: {
    tag: 'Service History',
    tagColor: 'var(--brick)',
    title: 'Declined / Cancelled Bookings',
    desc: 'Service requests that could not be fulfilled by the selected partner',
    ctaLabel: 'Book Alternative Partner',
    ctaIcon: 'fa-rotate-right',
    cardIcon: 'fa-circle-xmark',
    cardColor: 'var(--brick)',
    cardTitle: 'Unfulfilled Requests',
    cardNote: 'You can easily rebook with other certified providers in your area',
    emptyIcon: 'fa-shield-heart',
    emptyTitle: 'No Declined Orders',
    emptyDesc: 'Good news! None of your service requests have been cancelled or declined.',
    showRebook: true,
    avatarBg: 'var(--brick-light)',
    avatarColor: 'var(--brick)',
    avatarBorder: 'rgba(181, 64, 50, 0.3)',
    telLink: false,
  },
};

export default function UserOrdersStatusPage({ status }) {
  const cfg = CONFIG[status] || CONFIG.pending;
  const [orders, setOrders] = useState([]);
  const [myRatings, setMyRatings] = useState({});
  const [ratingOrder, setRatingOrder] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  const canRate = status === 'approved' || status === 'completed';

  useEffect(() => {
    setLoading(true);
    const reqs = [api.getUserOrders(status)];
    if (canRate) {
      reqs.push(api.getMyRatings().catch(() => []));
    }
    Promise.all(reqs)
      .then(([ordersRes, ratingsRes]) => {
        setOrders(Array.isArray(ordersRes) ? ordersRes : []);
        if (Array.isArray(ratingsRes)) {
          const map = {};
          ratingsRes.forEach((r) => {
            map[r.orderId] = r;
          });
          setMyRatings(map);
        }
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [status]);

  const handleRatingSaved = (res) => {
    if (res?.rating) {
      setMyRatings((prev) => ({ ...prev, [res.rating.orderId]: res.rating }));
    }
    setFeedback(res?.message || 'Thank you for your feedback!');
    setRatingOrder(null);
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/userDashboard"
        subtitle="Crafted Care"
        actions={
          <Link to="/userDashboard" className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-left" /> Dashboard
          </Link>
        }
      />

      <main className="qh-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="qh-hero-tag" style={cfg.tagColor ? { color: cfg.tagColor } : undefined}>
              {cfg.tag}
            </span>
            <h1 className="editorial-heading" style={{ fontSize: '2.1rem' }}>{cfg.title}</h1>
            <p className="text-muted" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>{cfg.desc}</p>
          </div>
          <Link to="/bookServiceStep1" className="qh-btn qh-btn-primary">
            <i className={`fas ${cfg.ctaIcon}`} /> {cfg.ctaLabel}
          </Link>
        </div>

        {feedback && (
          <div className="qh-alert qh-alert-success">
            <i className="fas fa-circle-check" />
            <div>{feedback}</div>
          </div>
        )}

        <div className="qh-card">
          <div className="qh-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <i className={`fas ${cfg.cardIcon}`} style={{ color: cfg.cardColor, fontSize: '1.15rem' }} />
              <h3 className="editorial-heading" style={{ fontSize: '1.25rem' }}>{cfg.cardTitle}</h3>
            </div>
            <div className="text-muted" style={{ fontSize: '0.85rem' }}>{cfg.cardNote}</div>
          </div>

          <div className="qh-table-container">
            <table className="qh-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Service Title</th>
                  <th>Description</th>
                  <th>{status === 'pending' ? 'Assigned Partner' : 'Service Partner'}</th>
                  {!cfg.showRebook && <th>Partner Contact</th>}
                  <th>{status === 'approved' ? 'Appointment Date' : 'Date'}</th>
                  <th>Time</th>
                  <th>Photos</th>
                  <th>Status</th>
                  {canRate && <th>Rating</th>}
                  {status === 'completed' && <th>Invoice</th>}
                  {cfg.showRebook && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {!loading && orders.length > 0 ? (
                  orders.map((order) => {
                    const existing = myRatings[order.id];
                    return (
                    <tr key={order.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--charcoal)' }}>
                          #{order.id}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: 'var(--charcoal)', display: 'block' }}>
                          {order.serviceTitle}
                        </span>
                      </td>
                      <td>
                        <span className="text-muted qh-desc-clamp">{order.serviceDescription}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', background: cfg.avatarBg, border: `1px solid ${cfg.avatarBorder}`, color: cfg.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>
                            {(order.serviceProviderName || 'P').charAt(0).toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 500 }}>{order.serviceProviderName || 'Partner'}</span>
                        </div>
                      </td>
                      {!cfg.showRebook && (
                        <td>
                          {cfg.telLink ? (
                            <a href={`tel:${order.serviceProviderContact}`} style={{ color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                              <i className="fas fa-phone" style={{ fontSize: '0.78rem' }} /> {order.serviceProviderContact}
                            </a>
                          ) : (
                            <span style={{ fontSize: '0.88rem', color: 'var(--charcoal)' }}>
                              <i className="fas fa-phone" style={{ color: 'var(--muted)', fontSize: '0.78rem' }} /> {order.serviceProviderContact}
                            </span>
                          )}
                        </td>
                      )}
                      <td>
                        <span style={{ fontSize: '0.88rem', color: 'var(--charcoal)', whiteSpace: 'nowrap' }}>
                          <i className="fas fa-calendar-day" style={{ color: 'var(--muted)', fontSize: '0.78rem' }} /> {order.date}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.88rem', color: 'var(--charcoal)', whiteSpace: 'nowrap' }}>
                          <i className="fas fa-clock" style={{ color: 'var(--muted)', fontSize: '0.78rem' }} /> {order.time}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          {order.issueImageUrl && (
                            <button
                              type="button" className="qh-photo-chip"
                              onClick={() => setPreviewPhoto({ title: 'Issue Photo (Before)', imageUrl: order.issueImageUrl, orderId: order.id })}
                            >
                              <i className="fas fa-image" /> Issue
                            </button>
                          )}
                          {order.completionImageUrl && (
                            <button
                              type="button" className="qh-photo-chip"
                              onClick={() => setPreviewPhoto({ title: 'Completion Photo (After)', imageUrl: order.completionImageUrl, orderId: order.id })}
                            >
                              <i className="fas fa-camera" /> Done
                            </button>
                          )}
                          {!order.issueImageUrl && !order.completionImageUrl && (
                            <span className="text-muted" style={{ fontSize: '0.8rem' }}>&mdash;</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={order.status} mode="customer" />
                      </td>
                      {canRate && (
                        <td>
                          {existing ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                              <StarRating value={existing.stars} />
                              <button
                                type="button"
                                className="qh-btn qh-btn-secondary qh-btn-sm"
                                onClick={() => setRatingOrder(order)}
                              >
                                <i className="fas fa-pen" /> Edit
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="qh-btn qh-btn-primary qh-btn-sm"
                              onClick={() => setRatingOrder(order)}
                            >
                              <i className="fas fa-star" /> Rate Provider
                            </button>
                          )}
                        </td>
                      )}
                      {status === 'completed' && (
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="qh-btn qh-btn-secondary qh-btn-sm"
                              title="View Invoice"
                              onClick={() => setInvoiceOrderId(order.id)}
                            >
                              <i className="fas fa-file-invoice" style={{ color: 'var(--terracotta)' }} /> View
                            </button>
                            <a
                              href={api.getInvoiceUrl(order.id)}
                              className="qh-btn qh-btn-secondary qh-btn-sm"
                              title="Download Invoice PDF"
                            >
                              <i className="fas fa-file-pdf" style={{ color: 'var(--brick)' }} />
                            </a>
                          </div>
                        </td>
                      )}
                      {cfg.showRebook && (
                        <td>
                          <Link to="/bookServiceStep1" className="qh-btn qh-btn-primary qh-btn-sm">
                            <i className="fas fa-rotate-right" /> Rebook
                          </Link>
                        </td>
                      )}
                    </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={status === 'completed' ? 11 : canRate ? 10 : 9}>
                      <div className="qh-empty-state">
                        <i className={`fas ${cfg.emptyIcon} qh-empty-icon`} style={status !== 'pending' ? { color: 'var(--sage)' } : undefined} />
                        <h3 className="qh-empty-title">{loading ? 'Loading...' : cfg.emptyTitle}</h3>
                        {!loading && (
                          <>
                            <p className="qh-empty-desc">{cfg.emptyDesc}</p>
                            {!cfg.showRebook && (
                              <Link to="/bookServiceStep1" className="qh-btn qh-btn-primary">
                                <i className="fas fa-calendar-plus" /> Book a Service
                              </Link>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />

      {ratingOrder && (
        <RateProviderModal
          order={ratingOrder}
          existingRating={myRatings[ratingOrder.id]}
          onClose={() => setRatingOrder(null)}
          onSaved={handleRatingSaved}
        />
      )}

      {previewPhoto && (
        <PhotoPreviewModal
          title={previewPhoto.title}
          imageUrl={previewPhoto.imageUrl}
          orderId={previewPhoto.orderId}
          onClose={() => setPreviewPhoto(null)}
        />
      )}

      {invoiceOrderId && (
        <InvoiceModal
          orderId={invoiceOrderId}
          canEdit={false}
          onClose={() => setInvoiceOrderId(null)}
        />
      )}
    </div>
  );
}
