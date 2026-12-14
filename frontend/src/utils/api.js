// utils/api.js - Centralized HTTP client with token management
const API_BASE = '/api';

let authToken = localStorage.getItem('ht_token');

async function parseErrorResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (response.status === 401 || response.status === 403) {
    // Auth failures handled by caller
  }

  const error = new Error(data.error || 'Request failed');
  error.error = data.error || 'Request failed';
  error.status = response.status;
  error.details = data.details;
  return error;
}

async function request(endpoint, body, options = {}) {
  const {
    headers: customHeaders,
    params,
    query,
    signal
  } = options;

  const isFormData = body instanceof FormData;

  const headers = {
    ...(!isFormData && { 'Content-Type': 'application/json' }),
    ...customHeaders
  };

  // Attach token to requests when available
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const queryString = params || query
    ? typeof params === 'string' || typeof query === 'string'
      ? (params || query)
      : '?' + new URLSearchParams(params || query).toString()
    : '';

  const response = await fetch(`${API_BASE}${endpoint}${queryString}`, {
    method: options.method || 'GET',
    headers,
    ...options,
    signal  // Support AbortController for timeout
  });

  // Handle non-JSON responses (redirect HTML from auth)
  const contentType = response.headers.get('content-type') || '';
  if (contentType.toLowerCase().includes('text/html')) {
    const text = await response.text();
    if (text.includes('This operation requires authentication')) {
      // Emit auth error - caller handles logout
      const err = new Error('Authentication required');
      err.status = 401;
      throw err;
    }
    return null;
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response.json();
}

/* PONEYTAIL: unified request handler. Upgrade path: token refresh / abort controller. */
export const api = {
  setToken: (token) => {
    authToken = token;
  },
  logout: () => {
    localStorage.removeItem('ht_token');
    authToken = null;
    window.location.href = '/';
  },
  get: (endpoint, params, options = {}) =>
    request(endpoint, null, { ...options, params }),
  post: (endpoint, body, options = {}) =>
    request(endpoint, body, { ...options, method: 'POST' }),
  put: (endpoint, body, options = {}) =>
    request(endpoint, body, { ...options, method: 'PUT' }),
  delete: (endpoint, body, options = {}) =>
    request(endpoint, body, { ...options, method: 'DELETE' }),
  update: (endpoint, body, options = {}) =>
    request(endpoint, body, { ...options, method: 'PATCH' }),

  uploadFile: async (endpoint, file, options = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    return request(endpoint, formData, { ...options, method: 'POST' });
  },

  // Charts API
  fetchChartData: async (symbol, timeframe = '1D', limit = 100) => {
    return request(`/charts/${symbol}?timeframe=${timeframe}&limit=${limit}`);
  },

  // Strategies API
  fetchStrategies: async () => {
    return request('/strategies');
  },
  createStrategy: async (strategy) => {
    return request('/strategies', strategy, { method: 'POST' });
  },
  updateStrategy: async (id, strategy) => {
    return request(`/strategies/${id}`, strategy, { method: 'PUT' });
  },
  deleteStrategy: async (id) => {
    return request(`/strategies/${id}`, null, { method: 'DELETE' });
  },

  // Backtests API
  runBacktest: async (config) => {
    return request('/backtests', config, { method: 'POST' });
  },
  fetchBacktests: async () => {
    return request('/backtests');
  },
  fetchBacktest: async (id) => {
    return request(`/backtests/${id}`);
  },

  // AI Review API
  generateAiReview: async (journalId) => {
    return request(`/ai/review/${journalId}`, null, { method: 'POST' });
  },

  // Alerts API
  fetchAlertRules: async () => {
    return request('/alerts/rules');
  },
  createAlertRule: async (rule) => {
    return request('/alerts/rules', rule, { method: 'POST' });
  }
};
