const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const API_BASE = `${API_ORIGIN}/api`;

export function resolveAssetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const error = new Error(data?.error || data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),

  // User
  registerUser: (payload) =>
    request('/users/register', { method: 'POST', body: JSON.stringify(payload) }),
  loginUser: (credentials) =>
    request('/users/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getUserDashboard: () => request('/users/dashboard'),
  getUserOrders: (status) =>
    request(`/users/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`),

  // Provider
  registerProvider: (payload) =>
    request('/providers/register', { method: 'POST', body: JSON.stringify(payload) }),
  loginProvider: (credentials) =>
    request('/providers/login', { method: 'POST', body: JSON.stringify(credentials) }),
  searchProviders: (category, pincode) =>
    request(
      `/providers/search?category=${encodeURIComponent(category)}&pincode=${encodeURIComponent(pincode)}`
    ),
  getProviderDashboard: () => request('/providers/dashboard'),
  getProviderOrders: () => request('/providers/orders'),
  getProviderOrdersToday: () => request('/providers/orders/today'),
  getProviderOrdersLast7Days: () => request('/providers/orders/last7days'),

  // Orders
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getBookedSlots: (providerContact, date) =>
    request(
      `/orders/booked-slots?providerContact=${encodeURIComponent(providerContact)}&date=${encodeURIComponent(date)}`
    ),
  getAllOrders: () => request('/orders'),
  updateOrderStatus: (id, status, extra = {}) =>
    request(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, ...extra }),
    }),
  uploadIssuePhoto: async (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/orders/${id}/issue-photo`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || 'Failed to upload issue photo.');
    }
    return data;
  },
  uploadCompletionPhoto: async (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/orders/${id}/completion-photo`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || 'Failed to upload completion photo.');
    }
    return data;
  },
  getInvoiceUrl: (id) => `${API_BASE}/orders/${id}/invoice`,
  getInvoiceData: (id) => request(`/orders/${id}/invoice-data`),
  updateInvoice: (id, payload) =>
    request(`/orders/${id}/invoice`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Admin
  loginAdmin: (credentials) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getAdminDashboard: () => request('/admin/dashboard'),
  getAdminProviders: (status) =>
    request(`/admin/providers${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  updateProviderStatus: (contact, status) =>
    request(`/admin/providers/${encodeURIComponent(contact)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getAdminUsers: () => request('/admin/users'),
  getAdminOrders: () => request('/admin/orders'),

  // Ratings
  submitRating: (payload) =>
    request('/ratings', { method: 'POST', body: JSON.stringify(payload) }),
  getRatingSummaries: () => request('/ratings/summaries'),
  getProviderRatings: (contact) =>
    request(`/ratings/provider/${encodeURIComponent(contact)}`),
  getMyRatings: () => request('/ratings/my'),
  getMyProviderRatings: () => request('/ratings/provider-me'),
};
