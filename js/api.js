// Ideogram API v3 client. The key lives only in memory (window.APP_KEY set by app.js).
window.IdeogramAPI = (() => {
  const base = () => (document.getElementById('apiBase').value.trim() || 'https://api.ideogram.ai').replace(/\/$/, '');

  async function post(path, form) {
    const viaProxy = !base().includes('api.ideogram.ai');
    if (!window.APP_KEY && !viaProxy) throw new Error('Paste your Ideogram API key first (step 1), or run the local proxy with a .env key.');
    let res;
    try {
      res = await fetch(base() + path, { method: 'POST', headers: window.APP_KEY ? { 'Api-Key': window.APP_KEY } : {}, body: form });
    } catch (e) {
      throw new Error('Network/CORS error calling Ideogram. Run "node proxy/server.mjs" and set API base to http://localhost:8787. (' + e.message + ')');
    }
    const text = await res.text();
    if (!res.ok) throw new Error(`Ideogram ${res.status}: ${text.slice(0, 300)}`);
    return JSON.parse(text);
  }

  function addCommon(f, o) {
    f.append('prompt', o.prompt);
    if (o.rendering_speed) f.append('rendering_speed', o.rendering_speed);
    // Ideogram requires AUTO or GENERAL when style references are sent.
    const hasStyle = (o.style_reference_images || []).length > 0;
    if (o.style_type) f.append('style_type', hasStyle && !['AUTO', 'GENERAL'].includes(o.style_type) ? 'AUTO' : o.style_type);
    f.append('magic_prompt', o.magic_prompt || 'OFF');
    f.append('num_images', String(o.num_images || 1));
    if (o.seed !== undefined && o.seed !== '') f.append('seed', String(o.seed));
    (o.style_reference_images || []).forEach(b => f.append('style_reference_images', b, 'style.png'));
    if (o.character_reference) f.append('character_reference_images', o.character_reference, 'character.png');
  }

  async function generate(o) {
    const f = new FormData();
    addCommon(f, o);
    if (o.negative_prompt) f.append('negative_prompt', o.negative_prompt);
    if (o.aspect_ratio) f.append('aspect_ratio', o.aspect_ratio);
    return post('/v1/ideogram-v3/generate', f);
  }

  async function edit(o) {
    const f = new FormData();
    f.append('image', o.image, 'image.png');
    f.append('mask', o.mask, 'mask.png');
    addCommon(f, o);
    return post('/v1/ideogram-v3/edit', f);
  }

  // Result URLs expire, so download to a Blob right away. Falls back to the proxy's /img route.
  async function download(url) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.blob();
    } catch (_) { /* CORS, try proxy */ }
    const b = base();
    if (b.includes('api.ideogram.ai')) return null; // no proxy configured, keep remote URL only
    const r = await fetch(b + '/img?url=' + encodeURIComponent(url));
    if (!r.ok) throw new Error('Image download failed: ' + r.status);
    return r.blob();
  }

  return { generate, edit, download };
})();
