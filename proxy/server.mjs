// Tiny local CORS proxy for the Ideogram API. No dependencies, Node 18+.
// Run:  node proxy/server.mjs   then set "API base" on the page to http://localhost:8787
// It forwards /v1/* and /v2/* to https://api.ideogram.ai and lets the page download
// generated images via /img?url=... (only ideogram.ai hosts). It never logs or stores your key.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.md': 'text/plain' };

// Read IDEOGRAM_API_KEY from .env in the repo root (never sent to the browser).
try {
  for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (_) { /* no .env */ }
const ENV_KEY = process.env.IDEOGRAM_API_KEY || '';
const PORT = process.env.PORT || 8787;
const UPSTREAM = 'https://api.ideogram.ai';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Api-Key, Content-Type',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Allow-Private-Network': 'true',
};

http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/__status') {
      res.writeHead(200, { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ proxy: true, envKey: !!ENV_KEY }));
    }
    if (url.pathname === '/img') {
      const target = new URL(url.searchParams.get('url'));
      if (!/(^|\.)ideogram\.ai$/.test(target.hostname)) { res.writeHead(400, cors); return res.end('host not allowed'); }
      const r = await fetch(target);
      res.writeHead(r.status, { ...cors, 'Content-Type': r.headers.get('content-type') || 'image/png' });
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    if (!/^\/v\d\//.test(url.pathname)) {
      // Serve the repo's static files, so http://localhost:8787/ runs the tool with no CORS issues.
      const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const file = path.join(ROOT, rel);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404, cors); return res.end('not found'); }
      res.writeHead(200, { ...cors, 'Cache-Control': 'no-store', 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      return res.end(fs.readFileSync(file));
    }
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = await fetch(UPSTREAM + url.pathname + url.search, {
      method: req.method,
      headers: { 'Api-Key': req.headers['api-key'] || ENV_KEY, 'Content-Type': req.headers['content-type'] || 'application/json' },
      body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
    });
    res.writeHead(r.status, { ...cors, 'Content-Type': r.headers.get('content-type') || 'application/json' });
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    res.writeHead(502, cors); res.end(String(e));
  }
}).listen(PORT, () => {
  console.log(ENV_KEY ? 'Using IDEOGRAM_API_KEY from .env' : 'No .env key: paste it in the page');
  console.log(`Lookbook Studio on http://localhost:${PORT}/  (demo: /demo.html)`);
});
