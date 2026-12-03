import test from 'node:test';
import assert from 'node:assert/strict';
import { POST as chatPOST, OPTIONS as chatOPTIONS } from '../api/chat.js';
import { GET as healthGET } from '../api/health.js';
import { resetRateLimitStore } from '../lib/security.js';
import { knowledgeBase } from '../lib/matcher.js';

const ALLOWED_ORIGIN = 'https://shak117.github.io';

function makeChatRequest(body, { origin = ALLOWED_ORIGIN, ip = '203.0.113.10', contentType = 'application/json' } = {}) {
  const headers = {
    'x-forwarded-for': ip,
  };
  if (contentType) headers['content-type'] = contentType;
  if (origin !== null) headers.origin = origin;

  return new Request('https://chatbot.example.vercel.app/api/chat', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

test.beforeEach(() => {
  process.env.ALLOWED_ORIGINS = 'https://shak117.github.io,http://localhost:5173';
  process.env.RATE_LIMIT_MAX_REQUESTS = '25';
  process.env.RATE_LIMIT_WINDOW_MS = '60000';
  process.env.MAX_MESSAGE_LENGTH = '500';
  resetRateLimitStore();
});

test('GET /api/health returns healthy status and CORS header for allowed origin', async () => {
  const req = new Request('https://chatbot.example.vercel.app/api/health', {
    method: 'GET',
    headers: { origin: ALLOWED_ORIGIN },
  });
  const res = await healthGET(req);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), ALLOWED_ORIGIN);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.equal(json.status, 'healthy');
  assert.equal(json.language, 'en');
});

test('Core hospital intents match deterministically without prohibited content', async () => {
  const cases = [
    ['Hello!', 'greeting'],
    ['Tell me about Mahajan Hospital', 'hospital_info'],
    ['What departments are available?', 'departments'],
    ['Tell me about Orthopaedics & Robotic Joint Replacement', 'orthopaedics'],
    ['Who are the doctors at the hospital?', 'doctors'],
    ['What facilities do you have like ICU and pharmacy?', 'facilities'],
    ['Do you accept cashless insurance or TPA?', 'insurance'],
    ['How can I book an appointment?', 'appointment'],
    ['What is your contact number and OPD timings?', 'contact'],
    ['Where is the hospital located in Satara?', 'location'],
    ['Someone had an accident with severe bleeding, emergency help!', 'emergency'],
    ['What medicine should I take to diagnose my fever?', 'medical_safety'],
    ['Can you tell me today cricket score?', 'unknown'],
  ];

  for (let i = 0; i < cases.length; i += 1) {
    const [message, expectedIntent] = cases[i];
    const res = await chatPOST(makeChatRequest({ message }, { ip: `198.51.100.${i + 1}` }));
    assert.equal(res.status, 200, `Unexpected status for "${message}"`);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.intent, expectedIntent, `Mismatch for "${message}"`);
    assert.ok(typeof data.reply === 'string' && data.reply.length > 15);
    assert.ok(Array.isArray(data.actions));
    assert.doesNotMatch(data.reply, /(gynaec|gynec|urolog)/i);
  }
});

test('WhatsApp number +91 9075023025 and non-confirmation disclaimer appear for appointments', async () => {
  const res = await chatPOST(makeChatRequest({ message: 'I want to book an appointment' }, { ip: '198.51.100.50' }));
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.intent, 'appointment');
  assert.match(data.reply, /9075023025/);
  assert.match(data.reply, /does not automatically confirm/i);
  const waAction = data.actions.find((a) => a.type === 'whatsapp');
  assert.ok(waAction);
  assert.match(waAction.value, /^https:\/\/wa\.me\/919075023025/);
});

test('Emergency response advises immediate attention and 02162 232299', async () => {
  const res = await chatPOST(makeChatRequest({ message: 'Urgent chest pain emergency' }, { ip: '198.51.100.51' }));
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.intent, 'emergency');
  assert.match(data.reply, /02162 232299/);
  assert.match(data.reply, /not a substitute for a qualified medical professional/i);
});

test('Knowledge base omits excluded specialties and numbering claims', () => {
  const serialized = JSON.stringify(knowledgeBase);
  assert.doesNotMatch(serialized, /(gynaec|gynec|urolog|14 departments|19 specialized|19 facilities)/i);
});

test('Validates empty, malformed, wrong-type, and oversized messages', async () => {
  const emptyRes = await chatPOST(makeChatRequest({ message: '   ' }, { ip: '198.51.100.60' }));
  assert.equal(emptyRes.status, 400);

  const missingRes = await chatPOST(makeChatRequest({}, { ip: '198.51.100.61' }));
  assert.equal(missingRes.status, 400);

  const oversizedRes = await chatPOST(makeChatRequest({ message: 'a'.repeat(501) }, { ip: '198.51.100.62' }));
  assert.equal(oversizedRes.status, 400);

  const badJsonRes = await chatPOST(makeChatRequest('{bad json', { ip: '198.51.100.63' }));
  assert.equal(badJsonRes.status, 400);

  const wrongContentType = await chatPOST(
    makeChatRequest({ message: 'hello' }, { ip: '198.51.100.64', contentType: 'text/plain' })
  );
  assert.equal(wrongContentType.status, 415);
});

test('Enforces strict CORS origin check on POST and OPTIONS', async () => {
  const disallowed = await chatPOST(
    makeChatRequest({ message: 'hello' }, { origin: 'https://evil-site.example', ip: '198.51.100.70' })
  );
  assert.equal(disallowed.status, 403);
  assert.equal(disallowed.headers.get('access-control-allow-origin'), null);

  const preflightAllowed = await chatOPTIONS(
    new Request('https://chatbot.example.vercel.app/api/chat', {
      method: 'OPTIONS',
      headers: { origin: 'https://shak117.github.io' },
    })
  );
  assert.equal(preflightAllowed.status, 204);
  assert.equal(preflightAllowed.headers.get('access-control-allow-origin'), 'https://shak117.github.io');
});

test('Enforces per-IP rate limiting cleanly with 429', async () => {
  process.env.RATE_LIMIT_MAX_REQUESTS = '3';
  resetRateLimitStore();

  for (let i = 0; i < 3; i += 1) {
    const okRes = await chatPOST(makeChatRequest({ message: 'hello' }, { ip: '198.51.100.80' }));
    assert.equal(okRes.status, 200);
  }

  const blockedRes = await chatPOST(makeChatRequest({ message: 'hello' }, { ip: '198.51.100.80' }));
  assert.equal(blockedRes.status, 429);
  assert.ok(blockedRes.headers.get('retry-after'));
  const data = await blockedRes.json();
  assert.equal(data.success, false);
});
