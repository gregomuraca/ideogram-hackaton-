// UI wiring and state for Lookbook Studio.
(() => {
  const $ = id => document.getElementById(id);
  const state = { brandKey: 'reformation', products: [], cast: [], model: null, sheet: null, shots: [], styleRefs: [] };
  let brand;

  // ---------- helpers ----------
  function toast(msg, err) {
    const d = document.createElement('div');
    d.textContent = msg; if (err) d.className = 'err';
    $('log').append(d);
    setTimeout(() => d.remove(), err ? 12000 : 4000);
  }
  const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (m, k) => (map[k] !== undefined ? map[k] : m));
  const speed = () => $('speed').value;
  const seedVal = () => ($('seed').value.trim() === '' ? undefined : Number($('seed').value));

  function modelText() {
    return fill(brand.model, { AGE: $('mAge').value, ETHNICITY: $('mEthnicity').value, BODY: $('mBody').value, HAIR: $('mHair').value });
  }
  function shotPrompt(key) {
    const [p1, p2] = state.products;
    return fill(brand.shots[key].prompt, {
      MODEL: modelText(), TOP: $('mTop').value, SHOES: $('mShoes').value,
      P1: p1.desc, P2: p2.desc, SETTING: $('setting').value, ...productVars(p2),
    });
  }

  let counter = 0;
  async function toResult(d, extra) {
    let blob = null; const n = ++counter;
    try { blob = await IdeogramAPI.download(d.url); } catch (e) { console.warn(e); }
    return { ...extra, n, seed: d.seed, prompt: d.prompt, remote: d.url, blob, src: blob ? URL.createObjectURL(blob) : d.url };
  }

  function card(r, opts = {}) {
    const el = document.createElement('div');
    el.className = 'card' + (r.loading ? ' loading' : '');
    const img = document.createElement('img');
    img.alt = r.label || 'generated image';
    img.src = r.src || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    img.onclick = () => r.src && lightbox(r.src);
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = `<span>${r.label || ''}${r.seed !== undefined ? ' · seed ' + r.seed : ''}</span>`;
    (opts.buttons || []).forEach(([txt, fn]) => {
      const b = document.createElement('button'); b.textContent = txt; b.onclick = fn; meta.append(b);
    });
    el.append(img, meta);
    return el;
  }
  function lightbox(src) {
    const d = document.createElement('div'); d.className = 'lightbox';
    d.innerHTML = `<img src="${src}" alt="">`; d.onclick = () => d.remove();
    document.body.append(d);
  }
  function busy(btn, on, label) {
    btn.disabled = on;
    if (on) { btn.dataset.t = btn.textContent; btn.textContent = label || 'Generating…'; }
    else if (btn.dataset.t) btn.textContent = btn.dataset.t;
  }
  function saveBlob(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async function blobFor(r) {
    if (r.blob) return r.blob;
    throw new Error('This image could not be downloaded into the page (CORS). Run "node proxy/server.mjs" and set API base to http://localhost:8787, then regenerate.');
  }

  // ---------- brand ----------
  function loadBrand(key) {
    state.brandKey = key; brand = BRANDS[key];
    $('brandTagline').textContent = brand.tagline;
    $('brandMood').innerHTML = brand.mood.map(m => `<span>${m}</span>`).join('');
    $('brandPalette').innerHTML = brand.palette.map(c => `<div><i style="background:${c.hex}"></i>${c.name}</div>`).join('');
    $('brandRules').innerHTML = Object.entries(brand.rules).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    const m = brand.defaults.model;
    $('mAge').value = m.age; $('mEthnicity').value = m.ethnicity; $('mBody').value = m.body;
    $('mHair').value = m.hair; $('mTop').value = m.top; $('mShoes').value = m.shoes;
    state.products = brand.defaults.products.map(p => ({ ...p, blob: null, src: null }));
    renderProducts();
    state.products.forEach(async p => {
      if (!p.image) return;
      try { const r = await fetch(p.image); if (r.ok) { p.blob = await r.blob(); p.src = URL.createObjectURL(p.blob); renderProducts(); } } catch (_) {}
    });
    $('setting').innerHTML = brand.settings.map(s => `<option>${s}</option>`).join('');
    $('shotList').innerHTML = Object.entries(brand.shots).map(([k, s]) =>
      `<label class="inline"><input type="checkbox" value="${k}" ${k !== 'back' ? 'checked' : ''}> ${s.label}</label>`).join('');
    state.styleRefs = [];
    (brand.styleRefs || []).forEach(async u => {
      try { const r = await fetch(u); if (r.ok) { state.styleRefs.push(await r.blob()); renderRefs(); } } catch (_) { /* file:// — upload manually */ }
    });
    $('qaList').innerHTML = brand.qa.map(q => `<li><label class="inline"><input type="checkbox"> ${q}</label></li>`).join('');
  }

  function renderProducts() {
    const wrap = $('products'); wrap.innerHTML = '';
    state.products.forEach((p, i) => {
      const el = document.createElement('div'); el.className = 'product';
      el.innerHTML = `
        <label class="thumb" style="${p.src ? `background-image:url(${p.src})` : ''}">${p.src ? '' : 'Upload product photo'}
          <input type="file" accept="image/*" hidden></label>
        <div class="fields">
          <label>Product ${i + 1} name <input data-k="name" value="${p.name}"></label>
          <label>Exact description (color, fabric, cut, hardware) <textarea data-k="desc" rows="3">${p.desc}</textarea></label>
          <label>Product page <input data-k="url" value="${p.url || ''}"></label>
        </div>`;
      el.querySelector('input[type=file]').onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        p.blob = f; p.src = URL.createObjectURL(f); renderProducts();
      };
      el.querySelectorAll('[data-k]').forEach(inp => inp.oninput = () => { p[inp.dataset.k] = inp.value; });
      el.querySelectorAll('[data-k]').forEach(inp => inp.onchange = () => {
        if (state.sheet || state.model) { state.sheet = null; renderSheet(); toast('Product changed: re-cast the model (step 4) so the old outfit is not reused as reference.'); }
      });
      wrap.append(el);
    });
  }

  // ---------- casting ----------
  async function cast() {
    const btn = $('btnCast'); busy(btn, true);
    const grid = $('castGrid'); grid.innerHTML = '';
    for (let i = 0; i < 4; i++) grid.append(card({ loading: true, label: 'casting…' }));
    try {
      const res = await IdeogramAPI.generate({
        prompt: shotPrompt('hero'), negative_prompt: brand.negative, aspect_ratio: '4x5',
        rendering_speed: speed(), style_type: 'AUTO', num_images: 4, seed: seedVal(), style_reference_images: state.styleRefs, product_refs: state.products.filter(p => p.blob).map(p => p.blob),
      });
      state.cast = await Promise.all(res.data.map((d, i) => toResult(d, { type: 'cast', label: 'Model ' + (i + 1) })));
      renderCast();
      toast('Pick your model.');
    } catch (e) { grid.innerHTML = ''; toast(e.message, true); }
    busy(btn, false);
  }
  function renderCast() {
    const grid = $('castGrid'); grid.innerHTML = '';
    state.cast.forEach(r => {
      const el = card(r, { buttons: [
        [state.model === r ? 'Selected ✓' : 'Use this model', () => { state.model = r; state.sheet = null; renderSheet(); renderCast(); toast(r.label + ' is now the character reference.'); }],
        ['Fix product', () => openMask(r)],
        ['Add to set', () => { state.shots.push({ ...r, type: 'hero', label: 'PDP hero (cast)' }); renderShots(); }],
      ] });
      if (state.model === r) el.classList.add('selected');
      grid.append(el);
    });
  }

  // ---------- character sheet ----------
  async function makeSheet() {
    if (!state.model) return toast('Pick a model first.', true);
    let ref; try { ref = await blobFor(state.model); } catch (e) { return toast(e.message, true); }
    const btn = $('btnSheet'); busy(btn, true);
    $('sheetGrid').innerHTML = ''; $('sheetGrid').append(card({ loading: true, label: 'character sheet…' }));
    try {
      const [p1] = state.products;
      const prompt = fill(brand.characterSheet, { MODEL: modelText(), TOP: $('mTop').value, P1: p1.desc, SHOES: $('mShoes').value, ...productVars(state.products[1]) });
      const res = await IdeogramAPI.generate({ prompt, negative_prompt: brand.negative, aspect_ratio: '16x9', rendering_speed: speed(),
        style_type: 'AUTO', num_images: 1, seed: seedVal(), character_reference: ref });
      state.sheet = await toResult(res.data[0], { type: 'sheet', label: 'Character sheet' });
      renderSheet(); toast('Character sheet is now the reference for every shot.');
    } catch (e) { $('sheetGrid').innerHTML = ''; toast(e.message, true); }
    busy(btn, false);
  }
  function renderSheet() {
    $('sheetGrid').innerHTML = '';
    if (!state.sheet) return;
    $('sheetGrid').append(card(state.sheet, { buttons: [
      ['Save', async () => saveBlob(await blobFor(state.sheet), state.brandKey + '_character_sheet.png')],
      ['Don\'t use', () => { state.sheet = null; renderSheet(); toast('Shots will use the chosen model photo.'); }],
    ] }));
  }

  // ---------- shots ----------
  async function shoot() {
    if (!state.model) return toast('Pick a model in step 4 first.', true);
    const refSrc = state.sheet || state.model;
    let ref; try { ref = await blobFor(refSrc); } catch (e) { return toast(e.message, true); }
    const prefix = state.sheet ? brand.sheetPrefix : '';
    const keys = [...$('shotList').querySelectorAll('input:checked')].map(i => i.value);
    if (!keys.length) return toast('Select at least one shot.', true);
    const btn = $('btnShoot'); busy(btn, true);
    const placeholders = keys.map(k => { const el = card({ loading: true, label: brand.shots[k].label }); $('shotGrid').prepend(el); return el; });
    await Promise.all(keys.map(async (k, i) => {
      try {
        const res = await IdeogramAPI.generate({
          prompt: prefix + shotPrompt(k), negative_prompt: brand.negative, aspect_ratio: brand.shots[k].aspect,
          rendering_speed: speed(), style_type: 'AUTO', num_images: 1, seed: seedVal(), character_reference: ref, style_reference_images: state.styleRefs, product_refs: state.products.filter(p => p.blob).map(p => p.blob),
        });
        const r = await toResult(res.data[0], { type: k, label: brand.shots[k].label, setting: k === 'insitu' ? $('setting').value : undefined });
        state.shots.push(r);
      } catch (e) { toast(brand.shots[k].label + ': ' + e.message, true); }
      placeholders[i].remove();
    }));
    renderShots(); busy(btn, false);
  }
  function renderShots() {
    const grid = $('shotGrid'); grid.innerHTML = '';
    [...state.shots].reverse().forEach(r => grid.append(card(r, { buttons: [
      ['Fix product', () => openMask(r)],
      ['Save', async () => saveBlob(await blobFor(r), fileName(r))],
      ['×', () => { state.shots = state.shots.filter(s => s !== r); renderShots(); }],
    ] })));
  }
  const fileName = r => `${state.brandKey}_${r.type}_${r.n}${r.edited ? '_edit' : ''}.png`;

  // ---------- masked edit ----------
  let maskTarget = null;
  async function openMask(r) {
    try { await blobFor(r); } catch (e) { return toast(e.message, true); }
    maskTarget = r;
    $('maskProduct').innerHTML = state.products.map((p, i) => `<option value="${i}">${p.name}</option>`).join('');
    const bagIdx = state.products.findIndex(p => productKind(p) === 'bag');
    if (bagIdx >= 0) $('maskProduct').value = String(bagIdx);
    updateMaskPrompt();
    MaskEditor.open(r.src);
  }
  function updateMaskPrompt() {
    const p = state.products[$('maskProduct').value || 0];
    $('maskPrompt').value = fill(brand.editPrompt, { DESC: p.desc });
  }
  async function applyMask() {
    if (MaskEditor.isEmpty()) return toast('Paint over the area to replace first.', true);
    const p = state.products[$('maskProduct').value];
    if (productKind(p) === 'bag' && MaskEditor.coverage() < 0.03) return toast('Paint a bigger area: cover the old bag plus room for the full ' + p.name + ' at real size (handles included).', true);
    const btn = $('maskApply'); busy(btn, true, 'Editing…');
    try {
      const useRef = $('maskUseRef').checked && p.blob;
      const res = await IdeogramAPI.edit({
        image: await blobFor(maskTarget),
        mask: await MaskEditor.exportMask({ pad: 24, invert: $('maskInvert').checked }),
        prompt: $('maskPrompt').value,
        rendering_speed: 'QUALITY', style_type: 'AUTO', num_images: 1,
        product_refs: useRef ? [p.blob] : [], style_reference_images: [],
      });
      const r = await toResult(res.data[0], { type: maskTarget.type, label: maskTarget.label + ' · ' + p.name + ' fixed', edited: true, before: fileName(maskTarget), setting: maskTarget.setting });
      if (!state.shots.includes(maskTarget)) state.shots.push(maskTarget);
      state.shots.push(r); renderShots();
      $('maskModal').close();
      toast('Edit applied. Compare it with the product photo in QA.');
      document.getElementById('s5').scrollIntoView({ behavior: 'smooth' });
    } catch (e) { toast(e.message, true); }
    busy(btn, false);
  }

  // ---------- export ----------
  async function downloadAll() {
    const all = state.shots.filter(r => r.blob);
    if (!all.length) return toast('No downloadable images yet.', true);
    for (const [i, r] of all.entries()) { saveBlob(r.blob, fileName(r)); await new Promise(res => setTimeout(res, 300)); }
  }
  function demoManifest() {
    const data = { brand: state.brandKey, created: new Date().toISOString(),
      images: state.shots.filter(r => r.blob).map(r => ({ file: fileName(r), type: r.type, label: r.label, seed: r.seed, edited: !!r.edited, before: r.before, setting: r.setting })) };
    saveBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'manifest.json');
    toast('Put manifest.json and the downloaded images in outputs/, then open demo.html.');
  }
  function recipe() {
    const data = {
      tool: 'Lookbook Studio', brand: state.brandKey, brandProfile: brand, model_version: 'ideogram-' + $('modelSel').value, rendering_speed: speed(), style_type: 'AUTO', styleReferenceCount: state.styleRefs.length, created: new Date().toISOString(),
      products: state.products.map(({ name, desc, url, kind }) => ({ name, desc, url, kind })),
      model: { age: $('mAge').value, ethnicity: $('mEthnicity').value, body: $('mBody').value, hair: $('mHair').value, top: $('mTop').value, shoes: $('mShoes').value },
      seed: $('seed').value, chosenModelSeed: state.model && state.model.seed, characterSheetSeed: state.sheet && state.sheet.seed, setting: $('setting').value,
      shots: state.shots.map(({ type, label, seed, prompt, edited }) => ({ type, label, seed, prompt, edited: !!edited })),
    };
    saveBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `${state.brandKey}_recipe.json`);
  }
  async function loadRecipe(file) {
    const d = JSON.parse(await file.text());
    if (d.brandProfile && !BRANDS[d.brand]) BRANDS[d.brand] = d.brandProfile;
    if (d.rendering_speed) $('speed').value = d.rendering_speed;
    if (BRANDS[d.brand]) { $('brandSelect').value = d.brand; loadBrand(d.brand); }
    d.products.forEach((p, i) => state.products[i] && Object.assign(state.products[i], p));
    renderProducts();
    const m = d.model;
    $('mAge').value = m.age; $('mEthnicity').value = m.ethnicity; $('mBody').value = m.body;
    $('mHair').value = m.hair; $('mTop').value = m.top; $('mShoes').value = m.shoes;
    $('seed').value = d.chosenModelSeed || d.seed || '';
    if (d.setting) $('setting').value = d.setting;
    toast('Recipe loaded. Upload product photos, then generate.');
  }

  // ---------- brand profile + style refs ----------
  function renderRefs() {
    $('styleRefs').innerHTML = '';
    state.styleRefs.forEach((b, i) => {
      const im = document.createElement('img'); im.src = URL.createObjectURL(b); im.title = 'Click to remove';
      im.onclick = () => { state.styleRefs.splice(i, 1); renderRefs(); };
      $('styleRefs').append(im);
    });
  }
  async function loadBrandFile(file) {
    const b = JSON.parse(await file.text());
    const key = (b.key || b.name || 'brand').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    BRANDS[key] = b;
    $('brandSelect').innerHTML = Object.entries(BRANDS).map(([k, x]) => `<option value="${k}">${x.name}</option>`).join('');
    $('brandSelect').value = key; loadBrand(key);
    toast('Brand profile loaded: ' + b.name);
  }

  // ---------- init ----------
  $('brandSelect').innerHTML = Object.entries(BRANDS).map(([k, b]) => `<option value="${k}">${b.name}</option>`).join('');
  $('brandSelect').onchange = e => loadBrand(e.target.value);
  $('apiKey').oninput = $('apiKey').onchange = e => { window.APP_KEY = e.target.value.trim(); };
  $('btnCast').onclick = cast;
  $('styleRefIn').onchange = e => { state.styleRefs.push(...[...e.target.files].slice(0, 3 - state.styleRefs.length)); renderRefs(); e.target.value = ''; };
  $('brandIn').onchange = e => e.target.files[0] && loadBrandFile(e.target.files[0]);
  $('btnBrandOut').onclick = () => saveBlob(new Blob([JSON.stringify({ key: state.brandKey, ...brand }, null, 2)], { type: 'application/json' }), `${state.brandKey}_brand-profile.json`);
  $('btnShoot').onclick = shoot;
  $('btnSheet').onclick = makeSheet;
  $('btnDownloadAll').onclick = downloadAll;
  $('btnRecipe').onclick = recipe;
  $('btnManifest').onclick = demoManifest;
  $('recipeIn').onchange = e => e.target.files[0] && loadRecipe(e.target.files[0]);
  $('maskProduct').onchange = updateMaskPrompt;
  $('maskBrush').oninput = e => MaskEditor.setBrush(e.target.value);
  $('maskErase').onchange = e => MaskEditor.setErase(e.target.checked);
  $('maskClear').onclick = () => MaskEditor.clear();
  $('maskApply').onclick = applyMask;
  $('maskClose').onclick = () => $('maskModal').close();
  const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
  try { const saved = localStorage.getItem('lookbook.apiBase'); if (saved) $('apiBase').value = saved; } catch (_) {}
  if (isLocal) $('apiBase').value = location.origin;
  $('apiBase').onchange = () => { try { localStorage.setItem('lookbook.apiBase', $('apiBase').value.trim()); } catch (_) {} };
  if (isLocal) fetch('/__status').then(r => r.json()).then(st => {
    if (st.envKey) { $('apiKey').placeholder = 'Key loaded from .env ✓ (leave empty)'; $('apiKey').classList.add('env-ok'); }
  }).catch(() => {});
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) $('localBanner').hidden = false;
  loadBrand('reformation');
})();
