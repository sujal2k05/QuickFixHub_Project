import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import CompleteTaskModal from '../components/CompleteTaskModal';
import PhotoPreviewModal from '../components/PhotoPreviewModal';
import InvoiceModal from '../components/InvoiceModal';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ViewOrdersPage() {
  const { session } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completingOrder, setCompletingOrder] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const canModerate = session.role === 'provider' || session.role === 'admin';
  const backPath =
    session.role === 'admin'
      ? '/admindashboard'
      : session.role === 'provider'
      ? '/providerDashboard'
      : '/userDashboard';

  useEffect(() => {
    api.getAllOrders()
      .then((res) => setOrders(Array.isArray(res) ? res : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const handleUpdate = async (id, status) => {
    try {
      const updated = await api.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    } catch {
      alert('Failed to update order status.');
    }
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo={backPath}
        subtitle="Crafted Care"
        actions={
          <Link to={backPath} className="qh-btn qh-btn-secondary qh-btn-sm">
            <i className="fas fa-arrow-left" /> Dashboard
          </Link>
        }
      />

      <main className="qh-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="qh-hero-tag">Orders Management</span>
            <h1 className="editorial-heading" style={{ fontSize: '2.1rem' }}>Service Orders Directory</h1>
            <p className="text-muted" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>
              Detailed log of customer service orders
            </p>
          </div>
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <i className="fas fa-clipboard-list" style={{ color: 'var(--terracotta)', fontSize: '1.15rem' }} />
              <h3 className="editorial-heading" style={{ fontSize: '1.25rem' }}>Service Records</h3>
            </div>
            <div className="text-muted" style={{ fontSize: '0.85rem' }}>Total: {orders.length} records</div>
          </div>

          <div className="qh-table-container">
            <table className="qh-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer Name</th>
                  <th>Contact</th>
                  <th>Email</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Service Title</th>
                  <th>Description</th>
                  <th>Photos</th>
                  <th>Status</th>
                  {canModerate && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {!loading && orders.length > 0 ? (
                  orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--charcoal)' }}>
                          #{order.id}
                        </span>
                      </td>
                      <td><span style={{ fontWeight: 600, color: 'var(--charcoal)', display: 'block' }}>{order.userName}</span></td>
                      <td>
                        <a href={`tel:${order.userContact}`} style={{ color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 500, fontSize: '0.88rem' }}>
                          <i className="fas fa-phone" style={{ fontSize: '0.78rem' }} /> {order.userContact}
                        </a>
                      </td>
                      <td><span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{order.email}</span></td>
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
                      {canModerate && (
                        <td>
                          {(order.status || '').toLowerCase() === 'completed' ? (
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                              <button
                                type="button" className="qh-btn qh-btn-primary qh-btn-sm"
                                title="View or Edit Invoice"
                                onClick={() => setInvoiceOrderId(order.id)}
                              >
                                <i className="fas fa-pen-to-square" /> Invoice
                              </button>
                              <a href={api.getInvoiceUrl(order.id)} className="qh-btn qh-btn-secondary qh-btn-sm" title="Download PDF">
                                <i className="fas fa-file-pdf" style={{ color: 'var(--brick)' }} />
                              </a>
                            </div>
                          ) : (order.status || '').toLowerCase() === 'approved' ? (
                            <button type="button" className="qh-btn qh-btn-completed qh-btn-sm" title="Mark Completed" onClick={() => setCompletingOrder(order)}>
                              <i className="fas fa-check-double" /> Complete
                            </button>
                          ) : (
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button type="button" className="qh-btn qh-btn-sage qh-btn-sm" title="Approve Request" onClick={() => handleUpdate(order.id, 'approved')}>
                                <i className="fas fa-check" />
                              </button>
                              <button type="button" className="qh-btn qh-btn-brick qh-btn-sm" title="Disapprove Request" onClick={() => handleUpdate(order.id, 'disapproved')}>
                                <i className="fas fa-times" />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={11}>
                      <div className="qh-empty-state">
                        <i className="fas fa-clipboard-list qh-empty-icon" />
                        <h3 className="qh-empty-title">{loading ? 'Loading...' : 'No Orders Available'}</h3>
                        {!loading && <p className="qh-empty-desc">There are no orders logged in the system at this time.</p>}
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
          canEdit={canModerate}
          onClose={() => setInvoiceOrderId(null)}
          onSaved={(updatedOrder) => {
            setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
          }}
        />
      )}
    </div>
  );
}
