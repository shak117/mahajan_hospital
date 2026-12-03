import { buildCorsHeaders, isOriginAllowed, jsonResponse } from '../lib/security.js';

export async function OPTIONS(request) {
  const origin = request.headers.get('origin') || '';
  if (!isOriginAllowed(origin)) {
    return jsonResponse({ success: false, error: 'Origin not allowed.' }, 403, origin, 'GET, OPTIONS');
  }
  const headers = buildCorsHeaders(origin, 'GET, OPTIONS');
  delete headers['Content-Type'];
  return new Response(null, { status: 204, headers });
}

export async function GET(request) {
  const origin = request.headers.get('origin') || '';
  if (!isOriginAllowed(origin)) {
    return jsonResponse({ success: false, error: 'Origin not allowed.' }, 403, origin, 'GET, OPTIONS');
  }

  return jsonResponse(
    {
      success: true,
      status: 'healthy',
      service: 'mahajan-hospital-chatbot-api',
      engine: 'deterministic-rules-v1',
      language: 'en',
      timestamp: new Date().toISOString(),
    },
    200,
    origin,
    'GET, OPTIONS'
  );
}
