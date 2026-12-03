const DEFAULT_ALLOWED_ORIGINS = ['https://shak117.github.io'];

// Lightweight per-instance sliding window store for serverless MVP rate limiting
const rateLimitStore = new Map();
let lastPruneAt = Date.now();

export function normalizeOrigin(origin) {
  if (!origin || typeof origin !== 'string') return '';
  return origin.trim().replace(/\/+$/, '');
}

export function getAllowedOrigins() {
  const configured = process.env.ALLOWED_ORIGINS;
  if (!configured || !configured.trim()) {
    return DEFAULT_ALLOWED_ORIGINS;
  }
  return configured
    .split(',')
    .map((item) => normalizeOrigin(item))
    .filter(Boolean);
}

export function isOriginAllowed(origin) {
  if (!origin) return true; // Non-browser tools / health probes without Origin header
  const normalized = normalizeOrigin(origin);
  if (!normalized || normalized === 'null') return false;
  return getAllowedOrigins().includes(normalized);
}

export function buildCorsHeaders(origin, methods = 'POST, OPTIONS') {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin',
  };

  const normalized = normalizeOrigin(origin);
  if (normalized && getAllowedOrigins().includes(normalized)) {
    headers['Access-Control-Allow-Origin'] = normalized;
    headers['Access-Control-Allow-Methods'] = methods;
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Max-Age'] = '600';
  }

  return headers;
}

export function jsonResponse(body, status = 200, origin = '', methods = 'POST, OPTIONS', extraHeaders = {}) {
  const headers = {
    ...buildCorsHeaders(origin, methods),
    ...extraHeaders,
  };
  return new Response(JSON.stringify(body), { status, headers });
}

export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim() || 'unknown';
  }
  const realIp = request.headers.get('x-real-ip');
  return realIp ? realIp.trim() : 'unknown';
}

export function getRateLimitConfig() {
  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000;
  const maxRequests = Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 25;
  return {
    windowMs: Math.max(1_000, windowMs),
    maxRequests: Math.max(1, maxRequests),
  };
}

export function getMaxMessageLength() {
  const configured = Number(process.env.MAX_MESSAGE_LENGTH);
  return Number.isFinite(configured) && configured > 0 ? Math.min(configured, 2000) : 500;
}

export function checkRateLimit(clientKey, now = Date.now()) {
  const { windowMs, maxRequests } = getRateLimitConfig();

  // Opportunistic cleanup to keep memory bounded across warm invocations
  if (now - lastPruneAt > windowMs) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      const fresh = timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) rateLimitStore.delete(key);
      else rateLimitStore.set(key, fresh);
    }
    lastPruneAt = now;
  }

  const existing = (rateLimitStore.get(clientKey) || []).filter((t) => now - t < windowMs);
  if (existing.length >= maxRequests) {
    const oldest = existing[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateLimitStore.set(clientKey, existing);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  existing.push(now);
  rateLimitStore.set(clientKey, existing);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.length),
    retryAfterSec: 0,
  };
}

export function resetRateLimitStore() {
  rateLimitStore.clear();
  lastPruneAt = Date.now();
}
