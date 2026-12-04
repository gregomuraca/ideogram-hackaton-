// Same proxy as server.mjs, as a Cloudflare Worker (paste into a new Worker, deploy,
// then set "API base" on the page to the worker URL). Stores nothing.
const UPSTREAM = 'https://api.ideogram.ai';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Api-Key, Content-Type',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    if (url.pathname === '/img') {
      const target = new URL(url.searchParams.get('url'));
      if (!/(^|\.)ideogram\.ai$/.test(target.hostname)) return new Response('host not allowed', { status: 400, headers: cors });
      const r = await fetch(target);
      return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': r.headers.get('content-type') || 'image/png' } });
    }
    if (!/^\/v\d\//.test(url.pathname)) return new Response('not found', { status: 404, headers: cors });
    const r = await fetch(UPSTREAM + url.pathname + url.search, {
      method: req.method,
      headers: { 'Api-Key': req.headers.get('Api-Key') || '', 'Content-Type': req.headers.get('Content-Type') || 'application/json' },
      body: req.method === 'POST' ? await req.arrayBuffer() : undefined,
    });
    return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': r.headers.get('content-type') || 'application/json' } });
  },
};
