import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import PhotoPreviewModal from '../components/PhotoPreviewModal';
import InvoiceModal from '../components/InvoiceModal';
import { api } from '../services/api';

export default function AdminApproveOrderPage() {
  const [data, setData] = useState({
    orders: [],
    totalCount: 0,
    approvedCount: 0,
    completedCount: 0,
    pendingCount: 0,
    rejectedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);

  useEffect(() => {
    api.getAdminOrders()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const approvedOrders = (data.orders || []).filter((o) => {
    const st = (o.status || '').toLowerCase();
    return st === 'approved' || st === 'completed';
  });

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/admindashboard"
        subtitle="Operations"
        isAdmin
        actions={
          <Link to="/admindashboard" className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-left" /> Dashboard
          </Link>
        }
      />

      <main className="qh-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="qh-hero-tag" style={{ color: 'var(--sage)' }}>Fulfillment Analytics</span>
            <h1 className="editorial-heading" style={{ fontSize: '2.1rem' }}>Approved Bookings Overview</h1>
            <p className="text-muted" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>
              Summary of service fulfillment and confirmed work orders
            </p>
          </div>
        </div>

        <div className="qh-stats-grid">
          <div className="qh-stat-card">
            <div className="qh-stat-icon icon-sand"><i className="fas fa-clipboard-list" /></div>
            <div>
              <div className="qh-stat-value">{data.totalCount}</div>
              <div className="qh-stat-label">Total Placed Orders</div>
            </div>
          </div>
          <div className="qh-stat-card">
            <div className="qh-stat-icon icon-sage"><i className="fas fa-circle-check" /></div>
            <div>
              <div className="qh-stat-value" style={{ color: 'var(--sage)' }}>{data.approvedCount}</div>
              <div className="qh-stat-label">Approved Appointments</div>
            </div>
          </div>
          <div className="qh-stat-card">
            <div className="qh-stat-icon" style={{ background: '#E6F2EF', color: '#23473D' }}><i className="fas fa-check-double" /></div>
            <div>
              <div className="qh-stat-value" style={{ color: '#23473D' }}>{data.completedCount || 0}</div>
              <div className="qh-stat-label">Completed Jobs</div>
            </div>
          </div>
          <div className="qh-stat-card">
            <div className="qh-stat-icon icon-amber"><i className="fas fa-hourglass-half" /></div>
            <div>
              <div className="qh-stat-value" style={{ color: 'var(--amber)' }}>{data.pendingCount}</div>
              <div className="qh-stat-label">Pending Confirmation</div>
            </div>
          </div>
          <div className="qh-stat-card">
            <div className="qh-stat-icon icon-brick"><i className="fas fa-circle-xmark" /></div>
            <div>
              <div className="qh-stat-value" style={{ color: 'var(--brick)' }}>{data.rejectedCount}</div>
              <div className="qh-stat-label">Declined Requests</div>
            </div>
          </div>
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <i className="fas fa-list-check" style={{ color: 'var(--sage)', fontSize: '1.15rem' }} />
              <h3 className="editorial-heading" style={{ fontSize: '1.25rem' }}>Confirmed Service Orders</h3>
            </div>
          </div>

          <div className="qh-table-container">
            <table className="qh-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Service Title</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Photos</th>
                  <th>Status</th>
                  <th>Invoice</th>
                </tr>
              </thead>
              <tbody>
                {!loading && approvedOrders.length > 0 ? (
                  approvedOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--charcoal)' }}>
                          #{order.id}
                        </span>
                      </td>
                      <td><span style={{ fontWeight: 600, color: 'var(--charcoal)', display: 'block' }}>{order.userName}</span></td>
                      <td>
                        <a href={`tel:${order.userContact}`} style={{ color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem' }}>
                          <i className="fas fa-phone" style={{ fontSize: '0.78rem' }} /> {order.userContact}
                        </a>
                      </td>
                      <td><span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{order.email}</span></td>
                      <td style={{ fontWeight: 600, color: 'var(--charcoal)' }}>{order.serviceTitle}</td>
                      <td><span className="text-muted qh-desc-clamp">{order.serviceDescription}</span></td>
                      <td>
                        <span style={{ fontSize: '0.88rem', whiteSpace: 'nowrap' }}>
                          <i className="fas fa-calendar-day" style={{ color: 'var(--muted)', fontSize: '0.78rem' }} /> {order.date}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.88rem', whiteSpace: 'nowrap' }}>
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
                        <StatusBadge status={order.status} />
                      </td>
                      <td>
                        {(order.status || '').toLowerCase() === 'completed' ? (
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <button
                              type="button" className="qh-btn qh-btn-secondary qh-btn-sm"
                              title="View or Edit Invoice"
                              onClick={() => setInvoiceOrderId(order.id)}
                            >
                              <i className="fas fa-file-invoice" style={{ color: 'var(--terracotta)' }} /> Invoice
                            </button>
                            <a href={api.getInvoiceUrl(order.id)} className="qh-btn qh-btn-secondary qh-btn-sm" title="Download PDF">
                              <i className="fas fa-file-pdf" style={{ color: 'var(--brick)' }} />
                            </a>
                          </div>
                        ) : (
                          <span className="text-muted" style={{ fontSize: '0.8rem' }}>&mdash;</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={11}>
                      <div className="qh-empty-state">
                        <i className="fas fa-clipboard-check qh-empty-icon" />
                        <h3 className="qh-empty-title">{loading ? 'Loading...' : 'No Approved Orders Found'}</h3>
                        {!loading && <p className="qh-empty-desc">There are no approved orders to display at the moment.</p>}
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
            setData((prev) => ({
              ...prev,
              orders: (prev.orders || []).map((o) => (o.id === updatedOrder.id ? updatedOrder : o)),
            }));
          }}
        />
      )}
    </div>
  );
}
