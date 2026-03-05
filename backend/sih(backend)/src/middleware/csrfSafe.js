// CSRF-safety middleware
// If Authorization: Bearer is present, we assume token-based auth (not subject to CSRF)
// Otherwise, enforce Origin/Referer to match allowed origin(s)

const allowedOrigin = process.env.FRONTEND_ORIGIN || '';

export function csrfSafe(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const hasBearer = authHeader.startsWith('Bearer ');
    if (hasBearer) return next();

    // For cookie/session-based requests, require same-origin via Origin or Referer
    const origin = req.headers.origin || '';
    const referer = req.headers.referer || '';

    if (!allowedOrigin) {
      // If not configured, fall back to allowing same-host referer
      const host = req.headers.host || '';
      if (referer && referer.includes(host)) return next();
      return res.status(403).json({ error: 'Forbidden (CSRF protection)' });
    }

    if (origin === allowedOrigin) return next();
    if (referer && referer.startsWith(allowedOrigin)) return next();

    return res.status(403).json({ error: 'Forbidden (CSRF protection)' });
  } catch (_) {
    return res.status(403).json({ error: 'Forbidden (CSRF protection)' });
  }
}


