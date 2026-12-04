// Fills demo.html from outputs/manifest.json (exported by Lookbook Studio, "Export demo manifest").
// Missing images show a labelled placeholder, so the page works before the shoot is done.
(async () => {
  const $ = id => document.getElementById(id);
  let m = { images: [] };
  try { const r = await fetch('outputs/manifest.json', { cache: 'no-store' }); if (r.ok) m = await r.json(); } catch (_) {}
  const imgs = m.images || [];
  const pick = type => imgs.filter(i => i.type === type && !i.edited);
  const final = type => { const e = imgs.filter(i => i.type === type && i.edited); return (e[e.length - 1] || pick(type)[0]); };

  function fig(i, label) {
    const f = document.createElement('figure');
    if (i) {
      const im = new Image(); im.src = 'outputs/' + i.file; im.alt = i.label || label; im.loading = 'lazy';
      im.onclick = () => zoom(im.src);
      f.append(im);
    } else {
      const ph = document.createElement('div'); ph.className = 'ph'; ph.textContent = label; f.append(ph);
    }
    const c = document.createElement('figcaption'); c.textContent = label; f.append(c);
    return f;
  }
  function zoom(src) { const z = $('zoom'); z.querySelector('img').src = src; z.hidden = false; }
  $('zoom').onclick = () => { $('zoom').hidden = true; };

  // 01 PDP set
  [['hero', 'Hero, full length'], ['threeq', '3/4'], ['back', 'Back'], ['detail', 'Detail']]
    .forEach(([t, l]) => $('pdp').append(fig(final(t), l)));

  // 02 before/after compares
  const edits = imgs.filter(i => i.edited && i.before);
  if (!edits.length) $('compares').append(fig(null, 'Before / after masked edit'));
  edits.slice(0, 3).forEach(e => {
    const w = document.createElement('div'); w.className = 'compare';
    w.innerHTML = `<img src="outputs/${e.before}" alt="Before"><div class="after"><img src="outputs/${e.file}" alt="After"></div>
      <span class="tag l">Before</span><span class="tag r">After</span><input type="range" min="0" max="100" value="50" aria-label="Compare">
      <button class="zbtn" aria-label="Zoom">⤢</button><p class="ccap">${e.label || ''}</p>`;
    const set = v => { w.querySelector('.after').style.clipPath = `inset(0 0 0 ${v}%)`; };
    w.querySelector('input').oninput = ev => set(ev.target.value); set(50);
    w.querySelector('.zbtn').onclick = () => zoom('outputs/' + e.file);
    $('compares').append(w);
  });

  // 03 in situ
  const ins = imgs.filter(i => i.type === 'insitu');
  (ins.length ? ins.slice(-3) : [null]).forEach(i => $('insitu').append(fig(i, i ? (i.setting || 'In situ') : 'In-situ campaign')));

  document.querySelectorAll('.evidence img').forEach(im => im.onclick = () => zoom(im.src));
  // guidance from the brand profile
  const b = window.BRANDS && BRANDS[m.brand || 'reformation'];
  if (b) {
    Object.entries(b.rules).forEach(([k, v]) => { const li = document.createElement('li'); li.innerHTML = `<b>${k}.</b> ${v}`; $('guide').append(li); });
    b.qa.forEach(q => { const li = document.createElement('li'); li.textContent = q; $('guide').append(li); });
  }
})();
