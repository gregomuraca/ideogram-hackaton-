# Lookbook Studio: brand-true product photography with Ideogram

Lookbook Studio turns a brand style guide and real product photos into store-ready model photography: one cast model, a character sheet, then a full PDP set (hero, waist-to-thigh crop, back, detail) plus an in-situ campaign shot. The preset brand is Reformation, with the Cynthia jeans (1307097) and the Camille bag (1319117).

## Test it yourself (5 minutes)

You need Node 18 or newer, git, and your own Ideogram API key.

```bash
git clone https://github.com/gregomuraca/ideogram-hackaton-.git
cd ideogram-hackaton-
echo "IDEOGRAM_API_KEY=your_key_here" > .env    # gitignored, stays on your machine
node proxy/server.mjs
```

Open **http://localhost:8787**. The page shows "Key loaded from .env", so you can leave the key field empty.

Why the proxy: api.ideogram.ai blocks browser calls (CORS). The proxy serves the page, forwards requests to Ideogram with the key from `.env`, and downloads results before their URLs expire. Nothing else is installed.

### Walkthrough

1. **Connect**: model Ideogram 4.6 (default) or 3. Speed sets 4.6 quality (Default = medium, Quality = high).
2. **Brand**: Reformation rules, palette and two style references are preloaded.
3. **Products**: the real product photos are preloaded and sent to 4.6 as references. Replace them with your own photo and description to try another product.
4. **Cast**: generates 4 model options; pick one, then **Make character sheet** (front, side, back, portrait) to lock identity.
5. **Shots**: generates the PDP set from the sheet, same seed for repeatability.
6. **Fix product**: on any shot, click Fix product, paint generously over the wrong item *and* the space the real one should fill, then Apply. This always uses Ideogram 4.6 with the product photo as reference, at high quality. If the edit changes everything except what you painted, tick **Invert mask** and apply again.
7. **QA / export**: compare against the product photo, download all, or export the recipe and manifest.

### Headless run (no browser)

```bash
node scripts/generate.mjs                      # cast -> sheet -> all shots into outputs/
node scripts/generate.mjs --seed 42 --setting 1 --quality medium
```

Then open `demo.html` (via the proxy, http://localhost:8787/demo.html) to see the results laid out next to the real product photos.

### What to expect

- A full run is about 7 images: roughly 1 to 2 minutes on 4.6 at high quality.
- Identity (face, hair, body) holds well across shots thanks to the character sheet.
- Jeans wash and fit are usually close on the first pass.

### Known limits

- **Accessory fidelity**: a structured bag can come back in the wrong shape or color in the first pass (e.g. a tan shoulder bag instead of the chocolate dome Camille). Fix product with the reference photo is the intended correction step; expect to retry once or twice.
- **Mask convention on 4.6**: we send black = edit, as on Ideogram 3. If your edits land outside the painted area, use Invert mask and tell us.
- Hands holding bags by the handles are the most common artifact.
- 4.6 has no negative prompt field; the brand's "avoid" list is appended to the prompt instead.
- The hosted GitHub Pages copy can show the tool and demo, but it cannot call Ideogram (CORS). Generation needs the local proxy.

## Files

- `index.html` + `js/` + `css/`: the tool. `js/brands.js` holds the brand preset as data (add a brand by copying its shape).
- `demo.html`: results page fed by `outputs/manifest.json`.
- `proxy/server.mjs`: local server and Ideogram proxy. `scripts/generate.mjs`: one-command shoot.
- `brand/`: style guide, style references, product photos.
- `AGENTS.md`: brief for coding agents working in this repo.

Your API key is only read from `.env` or typed into the page at runtime. It is never stored in the browser or committed.
