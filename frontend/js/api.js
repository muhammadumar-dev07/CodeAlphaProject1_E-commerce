const API_BASE = '/api';

class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || [];
  }
}

async function apiRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch (e) {
    // No JSON body (e.g. network failure before response)
  }

  if (!response.ok) {
    const message = (payload && payload.message) || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload && payload.errors);
  }

  return payload;
}

const api = {
  auth: {
    register: (data) => apiRequest('/auth/register', { method: 'POST', body: data }),
    login: (data) => apiRequest('/auth/login', { method: 'POST', body: data }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    me: () => apiRequest('/auth/me'),
  },
  products: {
    list: (query = '') => apiRequest(`/products${query}`),
    get: (id) => apiRequest(`/products/${id}`),
    categories: () => apiRequest('/products/categories'),
  },
  cart: {
    get: () => apiRequest('/cart'),
    add: (productId, quantity = 1) => apiRequest('/cart', { method: 'POST', body: { productId, quantity } }),
    update: (productId, quantity) =>
      apiRequest(`/cart/${productId}`, { method: 'PUT', body: { quantity } }),
    remove: (productId) => apiRequest(`/cart/${productId}`, { method: 'DELETE' }),
    clear: () => apiRequest('/cart', { method: 'DELETE' }),
  },
  orders: {
    checkout: (data) => apiRequest('/orders/checkout', { method: 'POST', body: data }),
    myOrders: () => apiRequest('/orders/my-orders'),
    get: (id) => apiRequest(`/orders/${id}`),
  },
};
