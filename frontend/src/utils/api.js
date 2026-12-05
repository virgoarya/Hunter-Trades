// utils/api.js - Centralized HTTP client with token management
const API_BASE = '/api';

async function parseErrorResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('ht_token');
    window.location.href = '/login';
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
    query
  } = options;

  const isFormData = body instanceof FormData;

  const headers = {
    ...(!isFormData && { 'Content-Type': 'application/json' }),
    ...customHeaders
  };

  // Attach token to requests when available in localStorage
  const token = localStorage.getItem('ht_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const queryString = params || query
    ? typeof params === 'string' || typeof query === 'string'
      ? (params || query)
      : '?' + new URLSearchParams(params || query).toString()
    : '';

  const response = await fetch(`${API_BASE}${endpoint}${queryString}`, {
    method: options.method || 'GET',
    headers,
    ...options
  });

  // Handle non-JSON responses (redirect HTML from auth)
  const contentType = response.headers.get('content-type') || '';
  if (contentType.toLowerCase().includes('text/html')) {
    const text = await response.text();
    if (text.includes('This operation requires authentication')) {
      localStorage.removeItem('ht_token');
      window.location.href = '/login';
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
  }
};

// Custom fetch wrapper for file uploads to screenshots
export const uploadFile = async (endpoint, file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const headers = {};
  const token = localStorage.getItem('ht_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers,
    body: formData
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response.json();
};
