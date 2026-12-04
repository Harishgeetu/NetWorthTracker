const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_KEY = 'wt_auth_token';
const SESSION_KEY = 'wt_session_id';

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const getStoredSessionId = () => localStorage.getItem(SESSION_KEY) || '';

export const setStoredAuthSession = (token, sessionId) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
  if (sessionId) {
    localStorage.setItem(SESSION_KEY, sessionId);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
};

export const clearStoredAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
};

async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, requireAuth = true } = options;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (requireAuth) {
    const token = getStoredToken();
    if (!token) {
      throw new Error('Authentication session not found. Please sign in.');
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const sessionId = getStoredSessionId();
  if (sessionId) {
    headers['x-session-id'] = sessionId;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.code = data.code;
    throw err;
  }

  return data;
}

export const authApi = {
  getStatus: () => apiRequest('/auth/status', { requireAuth: false }),
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: payload, requireAuth: false }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: payload, requireAuth: false }),
  adminLogin: (payload) =>
    apiRequest('/auth/admin/login', { method: 'POST', body: payload, requireAuth: false }),
  forgotPassword: (email) =>
    apiRequest('/auth/forgot-password', { method: 'POST', body: { email }, requireAuth: false }),
  resetPassword: (token, newPassword) =>
    apiRequest('/auth/reset-password', {
      method: 'POST',
      body: { token, newPassword },
      requireAuth: false,
    }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  heartbeat: () => apiRequest('/auth/heartbeat', { method: 'POST' }),
  me: () => apiRequest('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    apiRequest('/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    }),
};

export const userApi = {
  getProfile: () => apiRequest('/users/profile'),
  updateProfile: (updates) => apiRequest('/users/profile', { method: 'PUT', body: updates }),
};

export const adminApi = {
  getStats: () => apiRequest('/admin/stats'),
  getUsers: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') query.set(k, v);
    });
    const qs = query.toString();
    return apiRequest(`/admin/users${qs ? `?${qs}` : ''}`);
  },
  getUserDetails: (id) => apiRequest(`/admin/users/${encodeURIComponent(id)}`),
  getActiveUsers: () => apiRequest('/admin/active-users'),
  getLoginHistory: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') query.set(k, v);
    });
    const qs = query.toString();
    return apiRequest(`/admin/login-history${qs ? `?${qs}` : ''}`);
  },
  getAuditLogs: () => apiRequest('/admin/audit-logs'),
};

export const financeApi = {
  getDashboardData: (profileId) =>
    apiRequest(`/data/dashboard${profileId ? `?profileId=${encodeURIComponent(profileId)}` : ''}`),
  linkPlaidBank: (bankName) =>
    apiRequest('/data/plaid-link', { method: 'POST', body: { bankName } }),
  restoreData: (payload) => apiRequest('/data/restore', { method: 'POST', body: payload }),

  createAsset: (payload) => apiRequest('/assets', { method: 'POST', body: payload }),
  updateAsset: (id, payload) => apiRequest(`/assets/${id}`, { method: 'PUT', body: payload }),
  deleteAsset: (id) => apiRequest(`/assets/${id}`, { method: 'DELETE' }),

  createLiability: (payload) => apiRequest('/liabilities', { method: 'POST', body: payload }),
  updateLiability: (id, payload) => apiRequest(`/liabilities/${id}`, { method: 'PUT', body: payload }),
  deleteLiability: (id) => apiRequest(`/liabilities/${id}`, { method: 'DELETE' }),

  createTransaction: (payload) => apiRequest('/transactions', { method: 'POST', body: payload }),
  deleteTransaction: (id) => apiRequest(`/transactions/${id}`, { method: 'DELETE' }),

  createInvestment: (payload) => apiRequest('/investments', { method: 'POST', body: payload }),
  deleteInvestment: (id) => apiRequest(`/investments/${id}`, { method: 'DELETE' }),
  createPriceAlert: (payload) =>
    apiRequest('/investments/price-alerts', { method: 'POST', body: payload }),
  deletePriceAlert: (id) =>
    apiRequest(`/investments/price-alerts/${id}`, { method: 'DELETE' }),

  upsertBudget: (category, limit, currency) =>
    apiRequest('/budgets', { method: 'PUT', body: { category, limit, currency } }),

  createGoal: (payload) => apiRequest('/goals', { method: 'POST', body: payload }),
  contributeToGoal: (id, amount, fromAssetId) =>
    apiRequest(`/goals/${id}/contribute`, { method: 'POST', body: { amount, fromAssetId } }),
  deleteGoal: (id) => apiRequest(`/goals/${id}`, { method: 'DELETE' }),

  createReminder: (payload) => apiRequest('/reminders', { method: 'POST', body: payload }),
  toggleReminderPaid: (id) => apiRequest(`/reminders/${id}/toggle`, { method: 'PATCH' }),
  deleteReminder: (id) => apiRequest(`/reminders/${id}`, { method: 'DELETE' }),
};
