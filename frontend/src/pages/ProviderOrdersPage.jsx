import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import CompleteTaskModal from '../components/CompleteTaskModal';
import PhotoPreviewModal from '../components/PhotoPreviewModal';
import InvoiceModal from '../components/InvoiceModal';
import { api } from '../services/api';

const MODE_CONFIG = {
  all: {
    tag: 'Orders History',
    tagColor: undefined,
    title: 'All Assigned Service Orders',
    cardIcon: 'fa-list-check',
    cardColor: 'var(--terracotta)',
    cardTitle: 'Assigned Job Requests',
    cardNote: 'Accept to confirm appointment or decline if unavailable',
    emptyIcon: 'fa-calendar-xmark',
    emptyColor: undefined,
    emptyTitle: 'No Orders Found',
    emptyDesc: 'You do not have any customer requests assigned to your account yet.',
    showLabels: true,
    showEmail: true,
    showDate: true,
    fetcher: api.getProviderOrders,
  },
  today: {
    tag: 'Daily Itinerary',
    tagColor: 'var(--sage)',
    title: "Today's Scheduled Appointments",
    cardIcon: 'fa-calendar-day',
    cardColor: 'var(--sage)',
    cardTitle: "Today's Work Orders",
    cardNote: 'Please contact the homeowner 30 minutes prior to arrival',
    emptyIcon: 'fa-calendar-check',
    emptyColor: 'var(--sage)',
    emptyTitle: 'No Orders Scheduled For Today',
    emptyDesc: "You have no pending or confirmed appointments on today's calendar.",
    showLabels: false,
    showEmail: true,
    showDate: false,
    fetcher: api.getProviderOrdersToday,
  },
  last7days: {
    tag: 'Weekly Pipeline',
    tagColor: 'var(--amber)',
    title: 'Upcoming 7-Day Schedule',
    cardIcon: 'fa-calendar-week',
    cardColor: 'var(--amber)',
    cardTitle: 'Weekly Timeline',
    cardNote: 'Plan your materials, travel, and helper schedules in advance',
    emptyIcon: 'fa-calendar-xmark',
    emptyColor: undefined,
    emptyTitle: 'No Orders In Next 7 Days',
    emptyDesc: 'You currently have no scheduled appointments for this 7-day period.',
    showLabels: false,
    showEmail: false,
    showDate: true,
    fetcher: api.getProviderOrdersLast7Days,
  },
};

export default function ProviderOrdersPage({ mode = 'all' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = (searchParams.get('status') || '').toLowerCase();
  const cfg = MODE_CONFIG[mode] || MODE_CONFIG.all;
  const [orders, setOrders] = useState([]);
  const [providerName, setProviderName] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [completingOrder, setCompletingOrder] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await cfg.fetcher();
      setProviderName(res.provider || '');
      setOrders(Array.isArray(res.orders) ? res.orders : []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [cfg]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (id, newStatus) => {
    try {
      const updated = await api.updateOrderStatus(id, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      if (newStatus === 'completed') {
        setMessage(`Order #${id} marked as completed!`);
      } else if (newStatus === 'approved') {
        setMessage(`Order #${id} accepted and confirmed.`);
      } else if (newStatus === 'disapproved') {
        setMessage(`Order #${id} declined.`);
      }
    } catch {
      alert('Failed to update order status.');
    }
  };

  const displayedOrders = statusFilter
    ? orders.filter((o) => (o.status || 'pending').toLowerCase() === statusFilter)
    : orders;

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/providerDashboard"
        subtitle="Partner Operations"
        actions={
          <Link to="/providerDashboard" className="qh-btn qh-btn-secondary qh-btn-sm">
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
            <p className="text-muted" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>
              Service requests assigned to{' '}
              <strong>{providerName || 'Your Business Account'}</strong>
            </p>
          </div>
        </div>

        {message && (
          <div className="qh-alert qh-alert-success">
            <i className="fas fa-circle-check" />
            <div>{message}</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          {[
            { value: '', label: 'All' },
            { value: 'pending', label: 'Pending' },
            { value: 'approved', label: 'Confirmed' },
            { value: 'completed', label: 'Completed' },
            { value: 'disapproved', label: 'Declined' },
          ].map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              className={`qh-btn qh-btn-sm ${statusFilter === tab.value ? 'qh-btn-primary' : 'qh-btn-secondary'}`}
              onClick={() => {
                if (tab.value) setSearchParams({ status: tab.value });
                else setSearchParams({});
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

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
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Contact</th>
                  {cfg.showEmail && <th>Email</th>}
                  {cfg.showDate && <th>Date</th>}
                  <th>Time</th>
                  <th>Service Title</th>
                  <th>Description</th>
                  <th>Photos</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {!loading && displayedOrders.length > 0 ? (
                  displayedOrders.map((order) => {
                    const st = (order.status || 'pending').toLowerCase();
                    return (
                    <tr key={order.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--charcoal)' }}>
                          #{order.id}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: 'var(--charcoal)', display: 'block' }}>
                          {order.userName}
                        </span>
                      </td>
                      <td>
                        <a href={`tel:${order.userContact}`} style={{ color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem' }}>
                          <i className="fas fa-phone" style={{ fontSize: '0.78rem' }} /> {order.userContact}
                        </a>
                      </td>
                      {cfg.showEmail && (
                        <td><span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{order.email}</span></td>
                      )}
                      {cfg.showDate && (
                        <td>
                          <span style={{ fontSize: '0.88rem', whiteSpace: 'nowrap' }}>
                            <i className="fas fa-calendar-day" style={{ color: 'var(--muted)', fontSize: '0.78rem' }} /> {order.date}
                          </span>
                        </td>
                      )}
                      <td>
                        <span style={{ fontSize: '0.88rem', whiteSpace: 'nowrap', fontWeight: mode === 'today' ? 700 : 400, color: mode === 'today' ? 'var(--terracotta)' : undefined }}>
                          <i className="fas fa-clock" style={{ fontSize: '0.78rem' }} /> {order.time}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--charcoal)' }}>{order.serviceTitle}</td>
                      <td><span className="text-muted qh-desc-clamp">{order.serviceDescription}</span></td>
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
                      <td><StatusBadge status={order.status} /></td>
                      <td>
                        {st === 'completed' ? (
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="qh-btn qh-btn-primary qh-btn-sm"
                              title="View or Edit Invoice"
                              onClick={() => setInvoiceOrderId(order.id)}
                            >
                              <i className="fas fa-pen-to-square" /> Invoice
                            </button>
                            <a
                              href={api.getInvoiceUrl(order.id)}
                              className="qh-btn qh-btn-secondary qh-btn-sm"
                              title="Download Invoice PDF"
                            >
                              <i className="fas fa-file-pdf" style={{ color: 'var(--brick)' }} />
                            </a>
                          </div>
                        ) : st === 'approved' ? (
                          <button
                            type="button" className="qh-btn qh-btn-completed qh-btn-sm"
                            title="Mark Task Completed"
                            onClick={() => setCompletingOrder(order)}
                          >
                            <i className="fas fa-check-double" /> Mark Completed
                          </button>
                        ) : (
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              type="button" className="qh-btn qh-btn-sage qh-btn-sm"
                              title="Accept / Approve"
                              onClick={() => handleUpdate(order.id, 'approved')}
                            >
                              <i className="fas fa-check" />{cfg.showLabels ? ' Accept' : ''}
                            </button>
                            <button
                              type="button" className="qh-btn qh-btn-brick qh-btn-sm"
                              title="Decline / Disapprove"
                              onClick={() => handleUpdate(order.id, 'disapproved')}
                            >
                              <i className="fas fa-times" />{cfg.showLabels ? ' Decline' : ''}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10}>
                      <div className="qh-empty-state">
                        <i className={`fas ${cfg.emptyIcon} qh-empty-icon`} style={cfg.emptyColor ? { color: cfg.emptyColor } : undefined} />
                        <h3 className="qh-empty-title">{loading ? 'Loading...' : cfg.emptyTitle}</h3>
                        {!loading && <p className="qh-empty-desc">{cfg.emptyDesc}</p>}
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

      {completingOrder && (
        <CompleteTaskModal
          order={completingOrder}
          onClose={() => setCompletingOrder(null)}
          onCompleted={(updated) => {
            setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
            setMessage(`Order #${updated.id} marked as completed! Invoice PDF is ready.`);
            setCompletingOrder(null);
          }}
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
          canEdit
          onClose={() => setInvoiceOrderId(null)}
          onSaved={(updatedOrder) => {
            setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
            setMessage(`Invoice for Order #${updatedOrder.id} updated.`);
          }}
        />
      )}
    </div>
  );
}
