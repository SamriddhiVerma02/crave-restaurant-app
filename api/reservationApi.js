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
    const error = new Error(payload.message || 'Reservation request failed');
    error.status = response.status;
    error.errors = payload.errors;
    throw error;
  }

  return payload;
};

export const normalizeReservation = (reservation) => ({
  id: reservation._id,
  date: reservation.date,
  guests: reservation.guests,
  time: reservation.time,
  name: reservation.customerName,
  phone: reservation.customerPhone,
  email: reservation.customerEmail,
  request: reservation.specialRequest || '',
  status: reservation.status === 'cancelled' ? 'Cancelled' : 'Pending',
  reference: reservation.bookingReference,
  createdAt: reservation.createdAt,
});

export const fetchReservations = (token) =>
  request('/api/reservations', token, { method: 'GET' });

export const createReservation = (token, details) =>
  request('/api/reservations', token, {
    method: 'POST',
    body: JSON.stringify(details),
  });

export const cancelReservationApi = (token, reservationId) =>
  request(`/api/reservations/${reservationId}/cancel`, token, {
    method: 'PATCH',
  });
