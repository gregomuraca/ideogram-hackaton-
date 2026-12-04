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

  // Ideogram 4.6 (v2 API): no negative_prompt, style_type or character-reference fields.
  // References go in "images" (multipart); a mask edits the first image.
  const model = () => (document.getElementById('modelSel') || {}).value || '4.6';
  const QUALITY = { FLASH: 'very_low', TURBO: 'low', DEFAULT: 'medium', QUALITY: 'high' };
  const SIZES = { '4x5': '1024x1280', '16x9': '1536x864', '2x3': '1024x1536', '1x1': '1024x1024' };
  async function call46(o, { image, mask } = {}) {
    const f = new FormData();
    const prodNote = (o.product_refs || []).length ? ' The products must match the product reference photos exactly: same shape, color, handles, hardware and proportions.' : '';
    f.append('prompt', o.prompt + prodNote + (o.negative_prompt ? ' Avoid: ' + o.negative_prompt + '.' : ''));
    f.append('magic_prompt', 'off');
    f.append('num_images', String(o.num_images || 1));
    if (o.seed !== undefined && o.seed !== '') f.append('seed', String(o.seed));
    f.append('quality', QUALITY[o.rendering_speed] || 'medium');
    const imgs = [];
    if (image) imgs.push(image);
    if (o.character_reference) imgs.push(o.character_reference);
    (o.product_refs || []).forEach(b => imgs.push(b));
    (o.style_reference_images || []).forEach(b => imgs.push(b));
    imgs.slice(0, 5).forEach((b, i) => f.append('images', b, `ref${i}.png`));
    if (mask) f.append('mask', mask, 'mask.png');
    else f.append('size', SIZES[o.aspect_ratio] || 'auto');
    return post('/v2/image/generate/ideogram-4-6', f);
  }

  async function generate(o) {
    if (model() === '4.6') return call46(o);
    const f = new FormData();
    addCommon(f, o);
    if (o.negative_prompt) f.append('negative_prompt', o.negative_prompt);
    if (o.aspect_ratio) f.append('aspect_ratio', o.aspect_ratio);
    return post('/v1/ideogram-v3/generate', f);
  }

  // Product fixes always go through 4.6: it is the only endpoint that takes the product photo as an
  // object reference (v3 edit only accepts style references, which copy the look, not the bag).
  async function edit(o) {
    if (model() === '4.6' || (o.product_refs || []).length) return call46(o, { image: o.image, mask: o.mask });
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
