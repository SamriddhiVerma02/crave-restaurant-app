import { API_BASE_URL } from './config';

const request = async (path, token, options = {}) => {
  if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured');
  }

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

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The server returned an invalid response');
  }

  if (!response.ok) {
    const error = new Error(payload.message || 'Review request failed');
    error.status = response.status;
    error.errors = payload.errors;
    throw error;
  }

  return payload;
};

export const normalizeReview = (review, currentUserId = null) => {
  const customerId = review.customer?._id || review.customer;
  const isOwner = Boolean(
    review.isOwner ?? (currentUserId && customerId && customerId.toString() === currentUserId.toString())
  );

  return {
    id: review._id || review.id,
    menuItemId: review.menuItem?._id || review.menuItem,
    customer: customerId,
    customerName: review.customerName || review.customer?.name || 'Customer',
    rating: Number(review.rating) || 5,
    comment: review.comment || review.reviewText || '',
    reviewText: review.comment || review.reviewText || '',
    isOwner,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
};

export const fetchMenuItemReviews = (token, menuItemId) =>
  request(`/api/reviews/item/${menuItemId}`, token, { method: 'GET' });

export const createReview = (token, { menuItemId, rating, comment }) =>
  request('/api/reviews', token, {
    method: 'POST',
    body: JSON.stringify({ menuItemId, rating, comment }),
  });

export const updateReview = (token, reviewId, { rating, comment }) =>
  request(`/api/reviews/${reviewId}`, token, {
    method: 'PUT',
    body: JSON.stringify({ rating, comment }),
  });

export const deleteReview = (token, reviewId) =>
  request(`/api/reviews/${reviewId}`, token, {
    method: 'DELETE',
  });
