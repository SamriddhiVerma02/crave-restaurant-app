import { API_BASE_URL } from './config';

const request = async (path, options = {}) => {
  if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The server returned an invalid response');
  }

  if (!response.ok) {
    const error = new Error(payload.message || 'Authentication request failed');
    error.status = response.status;
    throw error;
  }

  return payload;
};

export const registerCustomer = (details) =>
  request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(details),
  });

export const loginCustomer = (details) =>
  request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(details),
  });

export const getCustomerProfile = (token) =>
  request('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

export const updateCustomerProfile = (token, details) =>
  request('/api/auth/me', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(details),
  });
