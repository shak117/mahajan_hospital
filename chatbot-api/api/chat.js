import { matchHospitalIntent } from '../lib/matcher.js';
import {
  buildCorsHeaders,
  checkRateLimit,
  getClientIp,
  getMaxMessageLength,
  isOriginAllowed,
  jsonResponse,
} from '../lib/security.js';

const MAX_RAW_BODY_BYTES = 8192;

export async function OPTIONS(request) {
  const origin = request.headers.get('origin') || '';
  if (!isOriginAllowed(origin)) {
    return jsonResponse({ success: false, error: 'Origin not allowed.' }, 403, origin);
  }
  const headers = buildCorsHeaders(origin, 'POST, OPTIONS');
  delete headers['Content-Type'];
  return new Response(null, { status: 204, headers });
}

export async function POST(request) {
  const origin = request.headers.get('origin') || '';

  try {
    if (!isOriginAllowed(origin)) {
      return jsonResponse({ success: false, error: 'Origin not allowed.' }, 403, origin);
    }

    const ip = getClientIp(request);
    const rate = checkRateLimit(ip);
    if (!rate.allowed) {
      return jsonResponse(
        {
          success: false,
          error: 'Too many requests. Please wait a moment before sending another message.',
        },
        429,
        origin,
        'POST, OPTIONS',
        { 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return jsonResponse(
        { success: false, error: 'Content-Type must be application/json.' },
        415,
        origin
      );
    }

    const rawText = await request.text();
    if (Buffer.byteLength(rawText, 'utf8') > MAX_RAW_BODY_BYTES) {
      return jsonResponse(
        { success: false, error: 'Request payload is too large.' },
        413,
        origin
      );
    }

    let payload;
    try {
      payload = JSON.parse(rawText);
    } catch {
      return jsonResponse(
        { success: false, error: 'Invalid JSON request body.' },
        400,
        origin
      );
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return jsonResponse(
        { success: false, error: 'Request body must be a JSON object.' },
        400,
        origin
      );
    }

    if (typeof payload.message !== 'string') {
      return jsonResponse(
        { success: false, error: 'Field "message" must be a non-empty string.' },
        400,
        origin
      );
    }

    const trimmed = payload.message.trim();
    if (!trimmed) {
      return jsonResponse(
        { success: false, error: 'Please enter a non-empty message.' },
        400,
        origin
      );
    }

    const maxLength = getMaxMessageLength();
    if (trimmed.length > maxLength) {
      return jsonResponse(
        {
          success: false,
          error: `Message exceeds the ${maxLength}-character limit. Please shorten your question.`,
        },
        400,
        origin
      );
    }

    const result = matchHospitalIntent(trimmed);

    return jsonResponse(
      {
        success: true,
        intent: result.intent,
        reply: result.reply,
        actions: result.actions,
      },
      200,
      origin,
      'POST, OPTIONS',
      { 'X-RateLimit-Remaining': String(rate.remaining) }
    );
  } catch (err) {
    console.error('[chatbot-api] Unexpected error in POST /api/chat:', err?.message || err);
    return jsonResponse(
      {
        success: false,
        error: 'Assistant service encountered an unexpected error. Please try again shortly.',
      },
      500,
      origin
    );
  }
}
