const REQUEST_TIMEOUT_MS = 65000; // Render free tier cold starts can take up to ~60s

/**
 * Structured API error preserving HTTP status and field-level validation details.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Resolve the /api/notes base URL cleanly across Vite proxy, Nginx proxy, and split cloud deploys.
 */
function resolveNotesBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw) {
    return '/api/notes';
  }
  if (raw.endsWith('/api')) {
    return `${raw}/notes`;
  }
  return `${raw}/api/notes`;
}

const NOTES_BASE_URL = resolveNotesBaseUrl();

/**
 * Perform a JSON HTTP request with timeout handling and normalized error extraction.
 */
async function request(url, options = {}) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      throw new ApiError(payload?.error || `Request failed with status ${response.status}`, {
        status: response.status,
        details: payload?.details || null,
      });
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err?.name === 'AbortError') {
      throw new ApiError(
        'The server took too long to respond. It may still be waking up — please try again in a moment.'
      );
    }
    throw new ApiError(
      'Unable to reach the server. Verify the backend is running and try again.'
    );
  } finally {
    clearTimeout(timerId);
  }
}

export const notesApi = {
  async getAll({ q, sort } = {}) {
    const params = new URLSearchParams();
    if (q && q.trim()) params.set('q', q.trim());
    if (sort) params.set('sort', sort);
    const queryString = params.toString();
    const url = queryString ? `${NOTES_BASE_URL}?${queryString}` : NOTES_BASE_URL;
    return request(url);
  },

  async getById(id) {
    return request(`${NOTES_BASE_URL}/${encodeURIComponent(id)}`);
  },

  async create({ title, content }) {
    return request(NOTES_BASE_URL, {
      method: 'POST',
      body: JSON.stringify({ title, content }),
    });
  },

  async update(id, { title, content }) {
    return request(`${NOTES_BASE_URL}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ title, content }),
    });
  },

  async remove(id) {
    return request(`${NOTES_BASE_URL}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
