import { API_BASE_URL } from './config';

const request = async (path, token, options = {}) => {
  if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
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
    const error = new Error(payload.message || 'Favorites request failed');
    error.status = response.status;
    throw error;
  }

  return payload;
};

export const fetchFavorites = (token) =>
  request('/api/favorites', token, { method: 'GET' });

export const addFavorite = (token, menuItemId) =>
  request(`/api/favorites/${menuItemId}`, token, { method: 'POST' });

export const removeFavorite = (token, menuItemId) =>
  request(`/api/favorites/${menuItemId}`, token, { method: 'DELETE' });
