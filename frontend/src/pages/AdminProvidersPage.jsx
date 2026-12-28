import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api } from '../services/api';

const CFG = {
  pending: {
    tag: 'Partner Verification',
    tagColor: 'var(--amber)',
    title: 'Pending Partner Approvals',
    desc: 'Service provider applications requiring credential verification and approval',
    cardIcon: 'fa-clock',
    cardColor: 'var(--amber)',
    cardTitle: 'Applications Awaiting Review',
    avatarBg: 'var(--amber-light)',
    avatarColor: 'var(--amber)',
    emptyIcon: 'fa-circle-check',
    emptyColor: 'var(--sage)',
    emptyTitle: 'All Caught Up!',
    emptyDesc: 'There are no pending partner registrations requiring verification right now.',
  },
  approved: {
    tag: 'Verified Partners',
    tagColor: 'var(--sage)',
    title: 'Active & Approved Professionals',
    desc: 'Verified craftspeople authorized to accept customer bookings across municipal territories',
    cardIcon: 'fa-certificate',
    cardColor: 'var(--sage)',
    cardTitle: 'Verified Partner Directory',
    avatarBg: 'var(--sage-light)',
    avatarColor: 'var(--sage-dark)',
    emptyIcon: 'fa-user-xmark',
    emptyColor: undefined,
    emptyTitle: 'No Approved Partners',
    emptyDesc: 'No service partners currently have approved status in the platform.',
  },
  disapproved: {
    tag: 'Compliance & Review',
    tagColor: 'var(--brick)',
    title: 'Disapproved Partner Applications',
    desc: 'Service providers declined during initial onboarding or suspended for compliance',
    cardIcon: 'fa-ban',
    cardColor: 'var(--brick)',
    cardTitle: 'Declined Accounts',
    avatarBg: 'var(--brick-light)',
    avatarColor: 'var(--brick)',
    emptyIcon: 'fa-shield-heart',
    emptyColor: 'var(--sage)',
    emptyTitle: 'No Disapproved Partners',
    emptyDesc: 'There are currently no declined partner accounts.',
  },
};

export default function AdminProvidersPage({ status }) {
  const cfg = CFG[status] || CFG.pending;
  const [providers, setProviders] = useState([]);
  const [ratingSummaries, setRatingSummaries] = useState({});
  const [removing, setRemoving] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getAdminProviders(status),
      api.getRatingSummaries().catch(() => ({})),
    ])
      .then(([res, summaries]) => {
        setProviders(Array.isArray(res) ? res : []);
        setRatingSummaries(summaries || {});
      })
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, [status]);

  const handleStatusChange = async (contact, newStatus) => {
    try {
      await api.updateProviderStatus(contact, newStatus);
      setRemoving((prev) => ({ ...prev, [contact]: true }));
      setTimeout(() => {
        setProviders((prev) => prev.filter((p) => p.contact !== contact));
        setRemoving((prev) => {
          const next = { ...prev };
          delete next[contact];
          return next;
        });
      }, 300);
    } catch {
      alert('Error updating provider status.');
    }
  };

  return (
    <div className="qh-page-shell">
      <Navbar
        brandTo="/admindashboard"
        subtitle="Platform Administration"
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
            <span className="qh-hero-tag" style={{ color: cfg.tagColor }}>{cfg.tag}</span>
            <h1 className="editorial-heading" style={{ fontSize: '2.1rem' }}>{cfg.title}</h1>
            <p className="text-muted" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>{cfg.desc}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            {status !== 'pending' && (
              <Link to="/viewAllProviders" className="qh-btn qh-btn-secondary qh-btn-sm">
                <i className="fas fa-clock-rotate-left" /> View Pending
              </Link>
            )}
            {status !== 'approved' && (
              <Link to="/viewApprovedProviders" className="qh-btn qh-btn-secondary qh-btn-sm">
                <i className="fas fa-certificate" /> View Approved
              </Link>
            )}
            {status !== 'disapproved' && (
              <Link to="/disapprovedProvider" className="qh-btn qh-btn-secondary qh-btn-sm">
                <i className="fas fa-ban" /> View Disapproved
              </Link>
            )}
          </div>
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <i className={`fas ${cfg.cardIcon}`} style={{ color: cfg.cardColor, fontSize: '1.15rem' }} />
              <h3 className="editorial-heading" style={{ fontSize: '1.25rem' }}>{cfg.cardTitle}</h3>
            </div>
          </div>

          <div className="qh-table-container">
            <table className="qh-table">
              <thead>
                <tr>
                  <th>Partner Name</th>
                  <th>Contact</th>
                  <th>Email</th>
                  <th>City</th>
                  <th>Category</th>
                  <th>Specialization</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!loading && providers.length > 0 ? (
                  providers.map((p) => (
                    <tr key={p.contact} className={removing[p.contact] ? 'row-removing' : undefined}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: cfg.avatarBg, color: cfg.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700 }}>
                            {(p.name || 'P').charAt(0).toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 700, color: 'var(--charcoal)' }}>{p.name}</span>
                        </div>
                      </td>
                      <td>
                        <a href={`tel:${p.contact}`} style={{ color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem' }}>
                          <i className="fas fa-phone" style={{ fontSize: '0.78rem' }} /> {p.contact}
                        </a>
                      </td>
                      <td><span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{p.email}</span></td>
                      <td>
                        <span style={{ fontSize: '0.88rem' }}>
                          <i className="fas fa-city" style={{ color: 'var(--muted)', fontSize: '0.78rem' }} /> {p.city}
                        </span>
                      </td>
                      <td><strong>{p.category}</strong></td>
                      <td><span className="text-muted" style={{ fontSize: '0.85rem' }}>{p.serviceType || '-'}</span></td>
                      <td>
                        {ratingSummaries[p.contact] ? (
                          <span className="qh-rating-pill">
                            <i className="fas fa-star" />{' '}
                            {Number(ratingSummaries[p.contact].averageRating).toFixed(1)}{' '}
                            <span style={{ fontWeight: 500, color: 'var(--muted)' }}>
                              ({ratingSummaries[p.contact].ratingCount})
                            </span>
                          </span>
                        ) : (
                          <span className="qh-rating-pill empty">
                            <i className="far fa-star" /> No ratings
                          </span>
                        )}
                      </td>
                      <td>
                        {status === 'approved' && (
                          <span className="qh-badge qh-badge-sage"><i className="fas fa-check-circle" /> Approved</span>
                        )}
                        {status === 'disapproved' && (
                          <span className="qh-badge qh-badge-brick"><i className="fas fa-circle-xmark" /> Disapproved</span>
                        )}
                        {status === 'pending' && (
                          <span className="qh-badge qh-badge-amber"><i className="fas fa-hourglass-half" /> {p.status}</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          {status === 'pending' && (
                            <>
                              <button type="button" className="qh-btn qh-btn-sage qh-btn-sm" onClick={() => handleStatusChange(p.contact, 'approved')}>
                                <i className="fas fa-check" /> Approve
                              </button>
                              <button type="button" className="qh-btn qh-btn-brick qh-btn-sm" onClick={() => handleStatusChange(p.contact, 'disapproved')}>
                                <i className="fas fa-times" /> Disapprove
                              </button>
                            </>
                          )}
                          {status === 'approved' && (
                            <button type="button" className="qh-btn qh-btn-brick qh-btn-sm" onClick={() => handleStatusChange(p.contact, 'disapproved')}>
                              <i className="fas fa-ban" /> Disapprove
                            </button>
                          )}
                          {status === 'disapproved' && (
                            <button type="button" className="qh-btn qh-btn-sage qh-btn-sm" onClick={() => handleStatusChange(p.contact, 'approved')}>
                              <i className="fas fa-rotate-left" /> Re-Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9}>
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
    </div>
  );
}
