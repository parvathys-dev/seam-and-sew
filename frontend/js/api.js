/**
 * Seam & Sew — API service layer
 * Thin wrapper around fetch() for talking to the Flask backend.
 * Every dashboard page includes this before its own page script.
 */
const API_BASE_URL = "http://127.0.0.1:5000/api";

const TokenStore = {
  get access() { return localStorage.getItem("seam_access_token"); },
  get refresh() { return localStorage.getItem("seam_refresh_token"); },
  set(access, refresh) {
    localStorage.setItem("seam_access_token", access);
    if (refresh) localStorage.setItem("seam_refresh_token", refresh);
  },
  clear() {
    localStorage.removeItem("seam_access_token");
    localStorage.removeItem("seam_refresh_token");
  },
};

async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && TokenStore.access) {
    headers["Authorization"] = `Bearer ${TokenStore.access}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // access token expired -> try a silent refresh once, then retry
  if (response.status === 401 && auth && TokenStore.refresh && !path.includes("/refresh")) {
    const refreshed = await apiRequest("/auth/refresh", {
      method: "POST",
      auth: false,
      body: undefined,
    }).catch(() => null);
    if (refreshed && refreshed.access_token) {
      TokenStore.set(refreshed.access_token);
      return apiRequest(path, { method, body, auth });
    }
    TokenStore.clear();
    window.location.href = "/pages/login.html";
    return;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

const Api = {
  // --- auth ---
  register: (payload) => apiRequest("/auth/register", { method: "POST", body: payload, auth: false }),
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: payload, auth: false }),
  me: () => apiRequest("/auth/me"),
  forgotPassword: (email) => apiRequest("/auth/forgot-password", { method: "POST", body: { email }, auth: false }),
  resetPassword: (token, password) => apiRequest("/auth/reset-password", { method: "POST", body: { token, password }, auth: false }),

  // --- dashboard ---
  dashboardSummary: () => apiRequest("/dashboard/summary"),
  revenueChart: () => apiRequest("/dashboard/revenue-chart"),
  orderStatusBreakdown: () => apiRequest("/dashboard/order-status-breakdown"),
  weeklyOrders: () => apiRequest("/dashboard/weekly-orders"),
  recentOrders: () => apiRequest("/dashboard/recent-orders"),
  recentCustomers: () => apiRequest("/dashboard/recent-customers"),

  // --- customers ---
  listCustomers: (params = "") => apiRequest(`/customers${params}`),
  getCustomer: (id) => apiRequest(`/customers/${id}`),
  createCustomer: (payload) => apiRequest("/customers", { method: "POST", body: payload }),
  updateCustomer: (id, payload) => apiRequest(`/customers/${id}`, { method: "PUT", body: payload }),
  deleteCustomer: (id) => apiRequest(`/customers/${id}`, { method: "DELETE" }),

  // --- orders ---
  listOrders: (params = "") => apiRequest(`/orders${params}`),
  getOrder: (id) => apiRequest(`/orders/${id}`),
  createOrder: (payload) => apiRequest("/orders", { method: "POST", body: payload }),
  updateOrder: (id, payload) => apiRequest(`/orders/${id}`, { method: "PUT", body: payload }),
  updateOrderStatus: (id, status) => apiRequest(`/orders/${id}/status`, { method: "PATCH", body: { status } }),
  deleteOrder: (id) => apiRequest(`/orders/${id}`, { method: "DELETE" }),

  // --- measurements ---
  listMeasurements: (customerId) => apiRequest(`/measurements?customer_id=${customerId}`),
  createMeasurement: (payload) => apiRequest("/measurements", { method: "POST", body: payload }),

  // --- invoices & payments ---
  listInvoices: () => apiRequest("/invoices"),
  createInvoice: (payload) => apiRequest("/invoices", { method: "POST", body: payload }),
  recordPayment: (payload) => apiRequest("/payments", { method: "POST", body: payload }),
  pendingPayments: () => apiRequest("/payments/pending"),

  // --- invoices & payments ---
  listInvoices: () => apiRequest("/invoices"),
  getInvoice: (id) => apiRequest(`/invoices/${id}`),
  createInvoice: (payload) =>
    apiRequest("/invoices", {
        method: "POST",
        body: payload
    }),

  updateInvoice: (id, payload) =>
    apiRequest(`/invoices/${id}`, {
        method: "PUT",
        body: payload
    }),

  deleteInvoice: (id) =>
    apiRequest(`/invoices/${id}`, {
        method: "DELETE"
    }),

  // Payments
  listPayments: () => apiRequest("/payments"),
  pendingPayments: () => apiRequest("/payments/pending"),
  recordPayment: (payload) =>
    apiRequest("/payments", {
        method: "POST",
        body: payload
    }),

  deletePayment: (id) =>
    apiRequest(`/payments/${id}`, {
        method: "DELETE"
    }),

  // --- inventory ---
  listInventory: (params = "") => apiRequest(`/inventory${params}`),
  createInventoryItem: (payload) => apiRequest("/inventory", { method: "POST", body: payload }),

  // --- employees ---
  listEmployees: (params = "") => apiRequest(`/employees${params}`),
  createEmployee: (payload) => apiRequest("/employees", { method: "POST", body: payload }),
};
