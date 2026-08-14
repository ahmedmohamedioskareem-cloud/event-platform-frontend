const BASE_URL = 'http://localhost:5000/api';

export class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (err) {
    throw new ApiError('Could not reach the server. Is the API running?', 0);
  }

  let body = null;
  try {
    body = await response.json();
  } catch (err) {
    
  }

  if (!response.ok || !body?.success) {
    const message = body?.message || `Request failed (${response.status})`;
    throw new ApiError(message, response.status, body?.errors || null);
  }

  return body.data;
}

export const api = {
  getDashboard: () => request('/dashboard'),

  getEvents: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v != null)
    ).toString();
    return request(`/events${query ? `?${query}` : ''}`);
  },

  getEvent: (id) => request(`/events/${id}`),

  createEvent: (data) =>
    request('/events', { method: 'POST', body: JSON.stringify(data) }),

  updateEvent: (id, data) =>
    request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),

  getAttendees: (id) => request(`/events/${id}/attendees`),

  registerAttendee: (id, data) =>
    request(`/events/${id}/register`, { method: 'POST', body: JSON.stringify(data) }),

  cancelRegistration: (id, registrationId) =>
    request(`/events/${id}/registrations/${registrationId}`, { method: 'DELETE' }),
};
