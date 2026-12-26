const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'shopsphere_auth_token';

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthToken() {
  setAuthToken('');
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed with status ${response.status}`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export function registerAccount(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginWithGoogle(credential) {
  return apiRequest('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  });
}

export function fetchUserProfile() {
  return apiRequest('/user/profile', { method: 'GET' });
}

export function addUserAddress(address) {
  return apiRequest('/user/addresses', {
    method: 'POST',
    body: JSON.stringify(address),
  });
}

export function updateUserAddress(id, address) {
  return apiRequest(`/user/addresses/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(address),
  });
}

export function deleteUserAddress(id) {
  return apiRequest(`/user/addresses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function saveMaskedCard(cardMetadata) {
  return apiRequest('/user/cards', {
    method: 'POST',
    body: JSON.stringify(cardMetadata),
  });
}

export function deleteSavedCard(id) {
  return apiRequest(`/user/cards/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function createOrder(orderPayload) {
  return apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify(orderPayload),
  });
}

export function fetchOrders() {
  return apiRequest('/orders', { method: 'GET' });
}
