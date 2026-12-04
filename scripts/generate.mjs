// One-command shoot: cast -> character sheet -> every shot, saved to outputs/ with manifest.json
// so demo.html fills in. Node 18+, no dependencies. Runs from your laptop (no browser CORS).
//
//   IDEOGRAM_API_KEY=xxx node scripts/generate.mjs [--brand reformation] [--seed 20261203] [--speed DEFAULT] [--setting 0]
//
// The key is read from the environment only; it is never written anywhere.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// Optional .env in the repo root: IDEOGRAM_API_KEY=...
try {
  const envFile = new URL('../.env', import.meta.url);
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const mm = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (mm && !process.env[mm[1]]) process.env[mm[1]] = mm[2].replace(/^["']|["']$/g, '');
  }
} catch (_) { /* no .env */ }
const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(a => a.trim().split(/\s+/)));
const KEY = process.env.IDEOGRAM_API_KEY;
if (!KEY) { console.error('Set IDEOGRAM_API_KEY first.'); process.exit(1); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'outputs');
fs.mkdirSync(OUT, { recursive: true });

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/brands.js'), 'utf8'), ctx);
const brandKey = args.brand || 'reformation';
const brand = ctx.window.BRANDS[brandKey];
const seed = Number(args.seed || 20261203);
const speed = args.speed || 'DEFAULT';
const setting = brand.settings[Number(args.setting || 0)];
const m = brand.defaults.model;
const [p1, p2] = brand.defaults.products;
const fill = (t, map) => t.replace(/\{(\w+)\}/g, (x, k) => (map[k] !== undefined ? map[k] : x));
const MODEL = fill(brand.model, { AGE: m.age, ETHNICITY: m.ethnicity, BODY: m.body, HAIR: m.hair });
const VARS = { MODEL, TOP: m.top, SHOES: m.shoes, P1: p1.desc, P2: p2.desc, SETTING: setting, ...ctx.window.productVars(p2) };
const styleRefs = (brand.styleRefs || []).map(f => new Blob([fs.readFileSync(path.join(ROOT, f))], { type: 'image/jpeg' }));

// --model 4.6 uses Ideogram 4.6 (POST /v2/image/generate/ideogram-4-6, multipart). It has no
// negative prompt or character-reference field; reference images go in "images" (character first).
const MODEL_VERSION = String(args.model || '4.6');
const SIZES = { '4x5': '1024x1280', '16x9': '1536x864', '2x3': '1024x1536', '1x1': '1024x1024' };
const productRefs = brand.defaults.products.filter(p => p.image).map(p => new Blob([fs.readFileSync(path.join(ROOT, p.image))], { type: 'image/jpeg' }));
async function generate46({ prompt, aspect, characterRef }) {
  const f = new FormData();
  f.append('prompt', prompt + ' The products must match the product reference photos exactly: same shape, color, handles, hardware and proportions. Avoid: ' + brand.negative + '.');
  f.append('magic_prompt', 'off');
  f.append('seed', String(seed));
  f.append('num_images', '1');
  f.append('quality', args.quality || 'high');
  if (characterRef) {
    f.append('images', characterRef, 'character.png');
    productRefs.forEach((b, i) => f.append('images', b, `product${i}.jpg`));
    styleRefs.slice(0, 2).forEach((b, i) => f.append('images', b, `style${i}.jpg`));
    f.append('size', SIZES[aspect] || 'auto');
  } else {
    productRefs.forEach((b, i) => f.append('images', b, `product${i}.jpg`));
    styleRefs.slice(0, 2).forEach((b, i) => f.append('images', b, `style${i}.jpg`));
    f.append('size', SIZES[aspect] || 'auto');
  }
  const r = await fetch('https://api.ideogram.ai/v2/image/generate/ideogram-4-6', { method: 'POST', headers: { 'Api-Key': KEY }, body: f });
  const t = await r.text();
  if (!r.ok) throw new Error(`Ideogram 4.6 ${r.status}: ${t.slice(0, 400)}`);
  const d = JSON.parse(t).data[0];
  const img = await fetch(d.url);
  return { blob: new Blob([await img.arrayBuffer()], { type: 'image/png' }), seed: d.seed };
}

async function generate(o) {
  if (MODEL_VERSION === '4.6') return generate46(o);
  return generate3(o);
}

async function generate3({ prompt, aspect, characterRef }) {
  const f = new FormData();
  f.append('prompt', prompt);
  f.append('negative_prompt', brand.negative);
  f.append('aspect_ratio', aspect);
  f.append('rendering_speed', speed);
  f.append('style_type', styleRefs.length ? 'AUTO' : 'REALISTIC');
  f.append('magic_prompt', 'OFF');
  f.append('num_images', '1');
  f.append('seed', String(seed));
  styleRefs.forEach((b, i) => f.append('style_reference_images', b, `style${i}.jpg`));
  if (characterRef) f.append('character_reference_images', characterRef, 'character.png');
  const r = await fetch('https://api.ideogram.ai/v1/ideogram-v3/generate', { method: 'POST', headers: { 'Api-Key': KEY }, body: f });
  const t = await r.text();
  if (!r.ok) throw new Error(`Ideogram ${r.status}: ${t.slice(0, 400)}`);
  const d = JSON.parse(t).data[0];
  const img = await fetch(d.url);
  return { blob: new Blob([await img.arrayBuffer()], { type: 'image/png' }), seed: d.seed };
}

const manifest = { model: MODEL_VERSION === '4.6' ? 'ideogram-4.6' : 'ideogram-3', brand: brandKey, created: new Date().toISOString(), seed, speed, setting, images: [] };
async function save(type, label, res, extra = {}) {
  const file = `${brandKey}_${type}.png`;
  fs.writeFileSync(path.join(OUT, file), Buffer.from(await res.blob.arrayBuffer()));
  manifest.images.push({ file, type, label, seed: res.seed, edited: false, ...extra });
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('saved', file);
}

console.log(`Ideogram ${MODEL_VERSION}, brand ${brand.name}, seed ${seed}, ${speed}, ${styleRefs.length} style refs`);
console.log('1/3 casting model…');
const cast = await generate({ prompt: fill(brand.shots.hero.prompt, VARS), aspect: '4x5' });
await save('cast', 'Cast model', cast);

console.log('2/3 character sheet…');
const sheet = await generate({ prompt: fill(brand.characterSheet, VARS), aspect: '16x9', characterRef: cast.blob });
await save('sheet', 'Character sheet', sheet);

console.log('3/3 shots (parallel)…');
await Promise.all(Object.entries(brand.shots).map(async ([k, s]) => {
  try {
    const res = await generate({ prompt: brand.sheetPrefix + fill(s.prompt, VARS), aspect: s.aspect, characterRef: sheet.blob });
    await save(k, s.label, res, k === 'insitu' ? { setting } : {});
  } catch (e) { console.error(k, e.message); }
}));
console.log(`Done. ${manifest.images.length} images in outputs/. Open demo.html, then commit outputs/ and push.`);
