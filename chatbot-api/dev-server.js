import http from 'node:http';
import * as chatHandler from './api/chat.js';
import * as healthHandler from './api/health.js';

if (!process.env.ALLOWED_ORIGINS) {
  process.env.ALLOWED_ORIGINS = 'http://localhost:5173,http://localhost:4173';
}

const PORT = Number(process.env.PORT) || 3001;

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://localhost:${PORT}`);
    const method = (req.method || 'GET').toUpperCase();

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) headers.set(k, v.join(', '));
      else if (typeof v === 'string') headers.set(k, v);
    }

    const bodyText = ['GET', 'HEAD', 'OPTIONS'].includes(method) ? undefined : await readRawBody(req);
    const webReq = new Request(url.toString(), {
      method,
      headers,
      body: bodyText,
    });

    let webRes;
    if (url.pathname === '/api/chat' && typeof chatHandler[method] === 'function') {
      webRes = await chatHandler[method](webReq);
    } else if (url.pathname === '/api/health' && typeof healthHandler[method] === 'function') {
      webRes = await healthHandler[method](webReq);
    } else {
      webRes = new Response(JSON.stringify({ success: false, error: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    res.statusCode = webRes.status;
    webRes.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    const text = await webRes.text();
    res.end(text);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ success: false, error: 'Internal server error' }));
  }
});

server.listen(PORT, () => {
  console.log(`Mahajan Chatbot API dev server listening on http://localhost:${PORT}`);
});
