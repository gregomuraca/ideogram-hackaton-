// Mask painter. Paint over the area to replace; exports a same-size PNG where
// black = edit and white = keep (Ideogram's convention).
window.MaskEditor = (() => {
  let img, overlay, octx, painting = false, brush = 60, erase = false;

  function open(blobUrl, onReady) {
    const stage = document.getElementById('maskStage');
    stage.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'mask-wrap';
    stage.append(wrap);
    img = new Image();
    img.onload = () => {
      overlay = document.createElement('canvas');
      overlay.width = img.naturalWidth; overlay.height = img.naturalHeight;
      overlay.className = 'mask-overlay';
      octx = overlay.getContext('2d');
      img.className = 'mask-img';
      wrap.append(img, overlay);
      bind();
      onReady && onReady();
    };
    img.src = blobUrl;
    document.getElementById('maskModal').showModal();
  }

  function pos(e) {
    const r = overlay.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return [(p.clientX - r.left) * overlay.width / r.width, (p.clientY - r.top) * overlay.height / r.height];
  }
  function dot(e) {
    const [x, y] = pos(e);
    octx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
    octx.fillStyle = 'rgba(220,40,60,0.55)';
    octx.beginPath(); octx.arc(x, y, brush * overlay.width / 1024, 0, Math.PI * 2); octx.fill();
  }
  function bind() {
    const start = e => { painting = true; dot(e); e.preventDefault(); };
    const move = e => { if (painting) { dot(e); e.preventDefault(); } };
    const end = () => { painting = false; };
    overlay.addEventListener('pointerdown', start);
    overlay.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  }

  function setBrush(v) { brush = Number(v); }
  function setErase(v) { erase = v; }
  function clear() { octx.clearRect(0, 0, overlay.width, overlay.height); }

  function isEmpty() {
    const d = octx.getImageData(0, 0, overlay.width, overlay.height).data;
    for (let i = 3; i < d.length; i += 4) if (d[i]) return false;
    return true;
  }

  // Share of the image that is painted (0..1), used to warn about masks too small to hold the product.
  function coverage() {
    const d = octx.getImageData(0, 0, overlay.width, overlay.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
    return n / (overlay.width * overlay.height);
  }

  // pad: grow the painted area by this many pixels so the whole object (and its edges/shadow) is regenerated.
  // invert: white = edit instead of black, in case an endpoint uses the opposite convention.
  function exportMask({ pad = 0, invert = false } = {}) {
    const c = document.createElement('canvas');
    c.width = overlay.width; c.height = overlay.height;
    const ctx = c.getContext('2d');
    const grown = document.createElement('canvas');
    grown.width = c.width; grown.height = c.height;
    const g = grown.getContext('2d');
    g.drawImage(overlay, 0, 0);
    for (let r = 4; r <= pad; r += 4) for (let a = 0; a < 16; a++) {
      const t = a * Math.PI / 8;
      g.drawImage(overlay, Math.round(Math.cos(t) * r), Math.round(Math.sin(t) * r));
    }
    const src = g.getImageData(0, 0, c.width, c.height);
    const out = ctx.createImageData(c.width, c.height);
    for (let i = 0; i < src.data.length; i += 4) {
      const painted = src.data[i + 3] > 0;
      const v = painted !== invert ? 0 : 255;
      out.data[i] = out.data[i + 1] = out.data[i + 2] = v; out.data[i + 3] = 255;
    }
    ctx.putImageData(out, 0, 0);
    return new Promise(r => c.toBlob(r, 'image/png'));
  }

  return { open, setBrush, setErase, clear, isEmpty, coverage, exportMask };
})();
