/**
 * Fallback 404 handler for unmatched API/server routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Route not found' });
}

/**
 * Centralized Express error-handling middleware.
 */
export function errorHandler(err, req, res, _next) {
  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload is too large' });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('[Error]', err);
  }

  const status = err?.status || err?.statusCode || 500;
  const message = err?.expose ? err.message : 'Internal server error';
  return res.status(status).json({ error: message });
}
