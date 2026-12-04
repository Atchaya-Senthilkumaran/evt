const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const EVENTS_ENDPOINT = `${API_BASE_URL}/api/events`;

/**
 * Sends a JSON HTTP request and throws a descriptive Error if the response is not ok.
 */
const request = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const details = Array.isArray(payload?.errors) ? payload.errors.join(' • ') : '';
    const message = details || payload?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload;
};

export const getEventStats = async (signal) => {
  const result = await request(`${EVENTS_ENDPOINT}/stats`, { signal });
  return result.data;
};

export const getEvents = async ({ search = '', status = 'all' } = {}, signal) => {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (status && status !== 'all') params.set('status', status);

  const queryString = params.toString();
  const url = queryString ? `${EVENTS_ENDPOINT}?${queryString}` : EVENTS_ENDPOINT;
  const result = await request(url, { signal });
  return result.data;
};

export const getEventById = async (id, signal) => {
  const result = await request(`${EVENTS_ENDPOINT}/${id}`, { signal });
  return result.data;
};

export const createEvent = async (eventData) => {
  const result = await request(EVENTS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(eventData),
  });
  return result.data;
};

export const updateEvent = async (id, eventData) => {
  const result = await request(`${EVENTS_ENDPOINT}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(eventData),
  });
  return result.data;
};

export const deleteEvent = async (id) => {
  const result = await request(`${EVENTS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return result.data;
};
