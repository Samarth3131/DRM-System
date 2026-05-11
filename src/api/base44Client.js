// src/api/base44Client.js
// Drop-in replacement for @base44/sdk — no Base44 dependency.
// All calls go to the local Express server via Vite's /api proxy.

const API_BASE   = '/api';
const TOKEN_KEY  = 'drm_token';

// ─── Token helpers (used by AuthContext too) ─────────────────────────────────
export const getToken    = () => localStorage.getItem(TOKEN_KEY);
export const setToken    = (t) => localStorage.setItem(TOKEN_KEY, t);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// ─── Core fetch wrapper ───────────────────────────────────────────────────────
const request = async (method, path, body) => {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body != null ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    const error = new Error(err.error || res.statusText);
    error.status = res.status;
    error.data   = err;
    throw error;
  }

  return res.json();
};

// ─── Entity client factory ────────────────────────────────────────────────────
// Matches base44 SDK: .list(sortBy, limit), .create(data), .update(id, data), .delete(id)
const makeEntityClient = (entityName) => ({
  list: (sortBy, limit) => {
    const p = new URLSearchParams();
    if (sortBy) p.set('sort', sortBy);
    if (limit)  p.set('limit', String(limit));
    const qs = p.toString() ? `?${p}` : '';
    return request('GET', `/entities/${entityName}${qs}`);
  },
  create: (data)        => request('POST',   `/entities/${entityName}`,      data),
  update: (id, data)    => request('PUT',    `/entities/${entityName}/${id}`, data),
  delete: (id)          => request('DELETE', `/entities/${entityName}/${id}`),
});

// ─── Exported client (same shape the app already uses) ───────────────────────
export const base44 = {
  auth: {
    /** Returns the current user object (throws 401 if not authenticated) */
    me: () => request('GET', '/auth/me'),

    /** Login with email + password. Stores JWT and returns user. */
    login: async (email, password) => {
      const data = await request('POST', '/auth/login', { email, password });
      setToken(data.token);
      return data.user;
    },

    /** Register a new account. Stores JWT and returns user. */
    register: async (email, password, fullName) => {
      const data = await request('POST', '/auth/register', { email, password, full_name: fullName });
      setToken(data.token);
      return data.user;
    },

    /** Clears the token and redirects to /login */
    logout: (_redirectUrl) => {
      removeToken();
      window.location.href = '/login';
    },

    /** Redirects to /login (called by AuthContext when unauthenticated) */
    redirectToLogin: (_fromUrl) => {
      window.location.href = '/login';
    },
  },

  entities: {
    // Entity names match the base44 SDK exactly
    User:        makeEntityClient('user'),
    Location:    makeEntityClient('location'),
    KPI:         makeEntityClient('kpi'),
    MonthlyData: makeEntityClient('monthlydata'),
  },

  functions: {
    /**
     * Replaces base44.functions.invoke("adminLogin", { email, password })
     * Routes to /api/auth/admin-login on the local server.
     * Returns { data: { user } } to match the original response shape.
     */
    invoke: async (fnName, params) => {
      const endpointMap = { adminLogin: 'admin-login' };
      const endpoint = endpointMap[fnName] || fnName;
      const data = await request('POST', `/auth/${endpoint}`, params);
      return { data };
    },
  },
};
