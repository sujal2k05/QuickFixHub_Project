import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api } from '../services/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAdminUsers()
      .then((res) => setUsers(Array.isArray(res) ? res : []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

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
            <span className="qh-hero-tag">Platform Accounts</span>
            <h1 className="editorial-heading" style={{ fontSize: '2.1rem' }}>Registered Customers</h1>
            <p className="text-muted" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>
              Total Registered Customers: <strong>{users.length}</strong> accounts
            </p>
          </div>
        </div>

        <div className="qh-card">
          <div className="qh-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <i className="fas fa-users" style={{ color: 'var(--terracotta)', fontSize: '1.15rem' }} />
              <h3 className="editorial-heading" style={{ fontSize: '1.25rem' }}>Customer Directory</h3>
            </div>
          </div>

          <div className="qh-table-container">
            <table className="qh-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Email</th>
                  <th>DOB</th>
                  <th>Street Address</th>
                  <th>Area</th>
                  <th>City</th>
                  <th>Pincode</th>
                </tr>
              </thead>
              <tbody>
                {!loading && users.length > 0 ? (
                  users.map((u) => (
                    <tr key={u.contact}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--sand-soft)', border: '1px solid var(--border)', color: 'var(--terracotta)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700 }}>
                            {(u.name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, color: 'var(--charcoal)' }}>{u.name}</span>
                        </div>
                      </td>
                      <td>
                        <a href={`tel:${u.contact}`} style={{ color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem' }}>
                          <i className="fas fa-phone" style={{ fontSize: '0.78rem' }} /> {u.contact}
                        </a>
                      </td>
                      <td><span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{u.email}</span></td>
                      <td>
                        <span style={{ fontSize: '0.88rem', whiteSpace: 'nowrap' }}>
                          <i className="fas fa-calendar" style={{ color: 'var(--muted)', fontSize: '0.78rem' }} /> {u.dob}
                        </span>
                      </td>
                      <td><span className="text-muted" style={{ fontSize: '0.88rem' }}>{u.address}</span></td>
                      <td><span style={{ fontSize: '0.88rem' }}>{u.area}</span></td>
                      <td><span style={{ fontSize: '0.88rem' }}>{u.city}</span></td>
                      <td><span className="qh-badge qh-badge-sand">{u.pincode}</span></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8}>
                      <div className="qh-empty-state">
                        <i className="fas fa-user-slash qh-empty-icon" />
                        <h3 className="qh-empty-title">{loading ? 'Loading...' : 'No Registered Users'}</h3>
                        {!loading && <p className="qh-empty-desc">No customer accounts found in the database.</p>}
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
