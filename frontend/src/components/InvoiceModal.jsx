import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

function fmtCurrency(val) {
  const num = Number(val || 0);
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function InvoiceModal({
  orderId,
  canEdit = false,
  initialEditMode = false,
  onClose,
  onSaved,
}) {
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(canEdit && initialEditMode);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  // Editable form state
  const [businessName, setBusinessName] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('unpaid');
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState('0');
  const [taxPercent, setTaxPercent] = useState('0');
  const [invoiceNotes, setInvoiceNotes] = useState('');

  const hydrateForm = (inv) => {
    setBusinessName(inv.businessName || '');
    setPaymentStatus(inv.paymentStatus || 'unpaid');
    setItems(
      (inv.items && inv.items.length > 0
        ? inv.items
        : [{ description: inv.serviceTitle || 'Home Service', quantity: 1, unitPrice: 0 }]
      ).map((item) => ({
        description: item.description || '',
        quantity: String(item.quantity ?? 1),
        unitPrice: String(item.unitPrice ?? 0),
      }))
    );
    setDiscount(String(inv.discount ?? 0));
    setTaxPercent(String(inv.taxPercent ?? 0));
    setInvoiceNotes(inv.invoiceNotes || '');
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    api.getInvoiceData(orderId)
      .then((data) => {
        setInvoice(data);
        hydrateForm(data);
      })
      .catch((err) => setError(err.message || 'Unable to load invoice.'))
      .finally(() => setLoading(false));
  }, [orderId]);

  const liveSubtotal = items.reduce((sum, item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const price = Math.max(0, Number(item.unitPrice) || 0);
    return sum + qty * price;
  }, 0);
  const liveDiscount = Math.min(liveSubtotal, Math.max(0, Number(discount) || 0));
  const liveTaxPct = Math.min(100, Math.max(0, Number(taxPercent) || 0));
  const liveTax = (liveSubtotal - liveDiscount) * (liveTaxPct / 100);
  const liveTotal = liveSubtotal - liveDiscount + liveTax;

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  };

  const addItem = () => {
    setItems((prev) => [...prev, { description: '', quantity: '1', unitPrice: '0' }]);
  };

  const removeItem = (idx) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanItems = items
      .filter((i) => i.description.trim().length > 0)
      .map((i) => ({
        description: i.description.trim(),
        quantity: Number(i.quantity) || 1,
        unitPrice: Number(i.unitPrice) || 0,
      }));

    if (cleanItems.length === 0) {
      setError('Add at least one line item with a description.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateInvoice(orderId, {
        businessName,
        paymentStatus,
        items: cleanItems,
        discount: Number(discount) || 0,
        taxPercent: Number(taxPercent) || 0,
        invoiceNotes,
      });
      setInvoice(res.invoice);
      hydrateForm(res.invoice);
      setEditing(false);
      setSuccess('Invoice saved! The customer can now see the updated invoice and PDF.');
      if (onSaved && res.order) {
        onSaved(res.order);
      }
    } catch (err) {
      setError(err.message || 'Failed to save invoice.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="qh-modal-backdrop" onClick={onClose}>
      <div className="qh-modal qh-invoice-modal" onClick={(e) => e.stopPropagation()}>
        {/* Top Modal Bar */}
        <div className="qh-modal-header">
          <div>
            <span className="qh-hero-tag" style={{ marginBottom: '0.15rem', fontSize: '0.72rem' }}>
              {editing ? 'Invoice Editor' : 'Service Invoice'}
            </span>
            <h3 className="editorial-heading" style={{ fontSize: '1.35rem' }}>
              {invoice ? invoice.invoiceNumber : `Order #${orderId}`}
            </h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {canEdit && invoice && !editing && (
              <button
                type="button"
                className="qh-btn qh-btn-primary qh-btn-sm"
                onClick={() => {
                  setSuccess('');
                  setError('');
                  setEditing(true);
                }}
              >
                <i className="fas fa-pen" /> Edit Invoice
              </button>
            )}
            {invoice && (
              <a
                href={api.getInvoiceUrl(orderId)}
                className="qh-btn qh-btn-secondary qh-btn-sm"
              >
                <i className="fas fa-file-pdf" style={{ color: 'var(--brick)' }} /> Download PDF
              </a>
            )}
            <button type="button" className="qh-modal-close" onClick={onClose} aria-label="Close">
              <i className="fas fa-xmark" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="qh-invoice-scroll">
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }} className="text-muted">
              Loading invoice...
            </div>
          ) : !invoice ? (
            <div style={{ padding: '2rem' }}>
              <div className="qh-alert qh-alert-error" style={{ marginBottom: 0 }}>
                <i className="fas fa-circle-exclamation" />
                <div>{error || 'Invoice not available.'}</div>
              </div>
            </div>
          ) : editing ? (
            /* ================= EDIT MODE (PROVIDER / ADMIN) ================= */
            <form onSubmit={handleSave}>
              <div className="qh-card-body">
                {error && (
                  <div className="qh-alert qh-alert-error">
                    <i className="fas fa-circle-exclamation" />
                    <div>{error}</div>
                  </div>
                )}

                <div className="qh-form-grid-2">
                  <div className="qh-form-group">
                    <label htmlFor="invBusinessName" className="qh-label">
                      Business / Provider Name on Invoice
                    </label>
                    <input
                      type="text"
                      id="invBusinessName"
                      className="qh-input no-icon"
                      placeholder="e.g. Vikram Electricals"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                    />
                  </div>
                  <div className="qh-form-group">
                    <label htmlFor="invPaymentStatus" className="qh-label">Payment Status</label>
                    <select
                      id="invPaymentStatus"
                      className="qh-select no-icon"
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value)}
                    >
                      <option value="unpaid">Unpaid (Pending)</option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <label className="qh-label" style={{ marginBottom: 0 }}>Itemized Charges *</label>
                    <button type="button" className="qh-btn qh-btn-secondary qh-btn-sm" onClick={addItem}>
                      <i className="fas fa-plus" /> Add Item
                    </button>
                  </div>

                  <div className="qh-inv-item-row" style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.35rem' }}>
                    <span>Description</span>
                    <span>Qty</span>
                    <span>Rate (₹)</span>
                    <span style={{ textAlign: 'right' }}>Amount</span>
                    <span />
                  </div>

                  {items.map((item, idx) => {
                    const rowAmt = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
                    return (
                      <div className="qh-inv-item-row" key={idx}>
                        <input
                          type="text"
                          className="qh-input no-icon"
                          style={{ padding: '0.55rem 0.75rem', fontSize: '0.88rem' }}
                          placeholder="Service or part name"
                          required
                          value={item.description}
                          onChange={(e) => updateItem(idx, 'description', e.target.value)}
                        />
                        <input
                          type="number"
                          className="qh-input no-icon"
                          style={{ padding: '0.55rem 0.65rem', fontSize: '0.88rem' }}
                          min="0.01"
                          step="any"
                          required
                          value={item.quantity}
                          onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                        />
                        <input
                          type="number"
                          className="qh-input no-icon"
                          style={{ padding: '0.55rem 0.65rem', fontSize: '0.88rem' }}
                          min="0"
                          step="0.01"
                          required
                          value={item.unitPrice}
                          onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                        />
                        <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.88rem', color: 'var(--charcoal)' }}>
                          {fmtCurrency(rowAmt)}
                        </div>
                        <button
                          type="button"
                          className="qh-modal-close"
                          onClick={() => removeItem(idx)}
                          disabled={items.length <= 1}
                          title="Remove item"
                          style={{ opacity: items.length <= 1 ? 0.3 : 1 }}
                        >
                          <i className="fas fa-trash" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="qh-form-grid-2">
                  <div className="qh-form-group">
                    <label htmlFor="invDiscount" className="qh-label">Discount (₹)</label>
                    <input
                      type="number"
                      id="invDiscount"
                      className="qh-input no-icon"
                      min="0"
                      step="0.01"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                    />
                  </div>
                  <div className="qh-form-group">
                    <label htmlFor="invTax" className="qh-label">Tax / GST (%)</label>
                    <input
                      type="number"
                      id="invTax"
                      className="qh-input no-icon"
                      min="0"
                      max="100"
                      step="0.01"
                      value={taxPercent}
                      onChange={(e) => setTaxPercent(e.target.value)}
                    />
                  </div>
                </div>

                <div className="qh-form-group">
                  <label htmlFor="invNotes" className="qh-label">Notes &amp; Warranty Terms</label>
                  <textarea
                    id="invNotes"
                    className="qh-textarea no-icon"
                    rows={3}
                    maxLength={1000}
                    placeholder="e.g. 30-day service warranty on replaced parts. Thank you!"
                    value={invoiceNotes}
                    onChange={(e) => setInvoiceNotes(e.target.value)}
                  />
                </div>

                <div className="qh-invoice-totals">
                  <div className="qh-invoice-total-row">
                    <span className="text-muted">Subtotal</span>
                    <span>{fmtCurrency(liveSubtotal)}</span>
                  </div>
                  {liveDiscount > 0 && (
                    <div className="qh-invoice-total-row">
                      <span className="text-muted">Discount</span>
                      <span style={{ color: 'var(--sage-dark)' }}>- {fmtCurrency(liveDiscount)}</span>
                    </div>
                  )}
                  {liveTaxPct > 0 && (
                    <div className="qh-invoice-total-row">
                      <span className="text-muted">Tax / GST ({liveTaxPct}%)</span>
                      <span>{fmtCurrency(liveTax)}</span>
                    </div>
                  )}
                  <div className="qh-invoice-total-row">
                    <span>Total Payable</span>
                    <span style={{ color: 'var(--terracotta)' }}>{fmtCurrency(liveTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="qh-card-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="qh-btn qh-btn-secondary"
                  onClick={() => {
                    hydrateForm(invoice);
                    setError('');
                    setEditing(false);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="qh-btn qh-btn-primary" disabled={saving}>
                  <i className="fas fa-floppy-disk" /> {saving ? 'Saving...' : 'Save Invoice'}
                </button>
              </div>
            </form>
          ) : (
            /* ================= VIEW MODE (CUSTOMER / PROVIDER / ADMIN) ================= */
            <div>
              {success && (
                <div className="qh-alert qh-alert-success" style={{ margin: '1rem 1.5rem 0 1.5rem' }}>
                  <i className="fas fa-circle-check" />
                  <div>{success}</div>
                </div>
              )}

              <div className="qh-invoice-banner" style={{ marginTop: success ? '1rem' : 0 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem' }}>QuickFixHub</div>
                  <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--sand)', marginTop: '0.15rem' }}>
                    Home Services Platform &bull; Service Invoice
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>{invoice.invoiceNumber}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--sand)' }}>
                    Issued: {invoice.issuedAt || invoice.date}
                  </div>
                  {invoice.updatedAt && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--sand-light)' }}>
                      Updated: {invoice.updatedAt}
                    </div>
                  )}
                </div>
              </div>

              <div className="qh-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.35rem' }}>
                  <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                    Order <strong>#{invoice.orderId}</strong> &bull; {invoice.serviceTitle} ({invoice.date} at {invoice.time})
                  </div>
                  <span
                    className={`qh-badge ${
                      (invoice.paymentStatus || '').toLowerCase() === 'paid'
                        ? 'qh-badge-completed'
                        : 'qh-badge-amber'
                    }`}
                  >
                    <i className={`fas ${(invoice.paymentStatus || '').toLowerCase() === 'paid' ? 'fa-circle-check' : 'fa-clock'}`} />{' '}
                    Payment: {(invoice.paymentStatus || 'unpaid').toUpperCase()}
                  </span>
                </div>

                <div className="qh-invoice-parties">
                  <div className="qh-invoice-box">
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '0.35rem' }}>
                      Billed To (Customer)
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--charcoal)' }}>{invoice.customer?.name}</div>
                    <div>{invoice.customer?.contact}</div>
                    <div className="text-muted">{invoice.customer?.email}</div>
                    {invoice.customer?.address && (
                      <div className="text-muted" style={{ marginTop: '0.2rem' }}>{invoice.customer.address}</div>
                    )}
                  </div>

                  <div className="qh-invoice-box">
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '0.35rem' }}>
                      Service Partner
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--charcoal)' }}>{invoice.provider?.businessName}</div>
                    {invoice.provider?.name && invoice.provider?.name !== invoice.provider?.businessName && (
                      <div>Partner: {invoice.provider.name}</div>
                    )}
                    <div>{invoice.provider?.contact}</div>
                    {invoice.provider?.category && (
                      <div className="text-muted">{invoice.provider.category}</div>
                    )}
                    {invoice.provider?.location && (
                      <div className="text-muted" style={{ marginTop: '0.2rem' }}>{invoice.provider.location}</div>
                    )}
                  </div>
                </div>

                <div className="qh-card" style={{ borderRadius: 'var(--radius-md)' }}>
                  <div className="qh-table-container">
                    <table className="qh-table">
                      <thead>
                        <tr>
                          <th>Item / Description</th>
                          <th style={{ textAlign: 'center' }}>Qty</th>
                          <th style={{ textAlign: 'right' }}>Rate</th>
                          <th style={{ textAlign: 'right' }}>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(invoice.items || []).map((item, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 500 }}>{item.description}</td>
                            <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                            <td style={{ textAlign: 'right' }}>{fmtCurrency(item.unitPrice)}</td>
                            <td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtCurrency(item.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="qh-invoice-totals">
                  <div className="qh-invoice-total-row">
                    <span className="text-muted">Subtotal</span>
                    <span>{fmtCurrency(invoice.subtotal)}</span>
                  </div>
                  {Number(invoice.discount) > 0 && (
                    <div className="qh-invoice-total-row">
                      <span className="text-muted">Discount</span>
                      <span style={{ color: 'var(--sage-dark)' }}>- {fmtCurrency(invoice.discount)}</span>
                    </div>
                  )}
                  {Number(invoice.taxPercent) > 0 && (
                    <div className="qh-invoice-total-row">
                      <span className="text-muted">Tax / GST ({invoice.taxPercent}%)</span>
                      <span>{fmtCurrency(invoice.taxAmount)}</span>
                    </div>
                  )}
                  <div className="qh-invoice-total-row">
                    <span>Total Payable</span>
                    <span style={{ color: 'var(--terracotta)' }}>{fmtCurrency(invoice.total)}</span>
                  </div>
                </div>

                {invoice.invoiceNotes && (
                  <div className="qh-invoice-box" style={{ marginTop: '1.25rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '0.3rem' }}>
                      Notes &amp; Warranty Terms
                    </div>
                    <div style={{ whiteSpace: 'pre-line', color: 'var(--charcoal)' }}>
                      {invoice.invoiceNotes}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
