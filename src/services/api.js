const API_BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'vahana_auth_jwt_v1';

export const isBackendConfigured = () => Boolean(API_BASE);

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

async function apiFetch(path, options = {}) {
  if (!API_BASE) return null;
  const token = getAuthToken();
  const res = await fetch(`${API_BASE.replace(/\/$/, '')}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  sendOtp: (phone, purpose) =>
    apiFetch('/api/auth/send-otp', { method: 'POST', body: JSON.stringify({ phone, purpose }) }),
  signup: (payload) =>
    apiFetch('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => apiFetch('/api/auth/me'),
  updateProfile: (patch) =>
    apiFetch('/api/profile', { method: 'PUT', body: JSON.stringify(patch) }),
  linkEmail: (email) =>
    apiFetch('/api/profile/link-email', { method: 'POST', body: JSON.stringify({ email }) }),
  deleteAccount: () => apiFetch('/api/account', { method: 'DELETE' }),
  createSubscription: (sub) =>
    apiFetch('/api/subscriptions', { method: 'POST', body: JSON.stringify(sub) }),
  createPaymentOrder: (amountInr, bonusInr = 0, purpose = 'wallet_recharge') =>
    apiFetch('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ amountInr, bonusInr, purpose }),
    }),
  verifyPayment: (payload) =>
    apiFetch('/api/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),
};
