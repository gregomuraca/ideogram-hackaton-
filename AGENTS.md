# AGENTS.md: shared brief for every coding agent (Codex, Claude, others)

This file is the single source of truth for humans and agents working in this repo. `CLAUDE.md` only points here. If you change how we work, change it here.

## Project
Ideogram community hackathon, Dec 3 2026, 2-hour limit. Team: Gregorio (uses Claude) and Steffan (uses Codex).

Challenge: pick a brand (we picked **Reformation**), generate a realistic model, style it with **2 of the brand's products**, and deliver a **shareable, repeatable workflow** (a web page). Images must be usable on the brand's store page. Bonus: in-situ (lifestyle) photography.

Judged on:
1. **Production ready**: product fidelity, correct scale, no AI artifacts.
2. **Brand fit**: look and feel, lighting, composition.
3. **Ease of use**: anyone can repeat the workflow.

Product pair: Cynthia High Rise Straight Jeans + Camille Shoulder Bag (URLs in the style guide). reformation.com blocks server fetching, so product images are uploaded by the user from their browser.

## File layout
```
AGENTS.md                      this brief
CLAUDE.md                      points to AGENTS.md
README.md                      short public description
brand/reformation-style-guide.md   photo rules, casting, palette, prompt templates, QA checklist
index.html                     the workflow page (static, no build step)
css/styles.css                 page styles
js/brands.js                   brand presets as data (style rules + prompt templates)
js/api.js                      Ideogram API calls (generate, edit, image download)
js/mask.js                     mask painting editor for masked edits
js/app.js                      UI wiring and state
proxy/server.mjs               tiny local CORS proxy (Node 18+, no deps)
proxy/worker.js                same proxy as a Cloudflare Worker
```
Keep brand-specific content in `js/brands.js` and `brand/`, not hard-coded in the UI, so a new brand is a data change.

## Ideogram API (v3, verified from developer.ideogram.ai)
- Generate: `POST https://api.ideogram.ai/v1/ideogram-v3/generate`, multipart form, header `Api-Key`.
  Fields: prompt, negative_prompt, aspect_ratio (e.g. `4x5`, `2x3`), rendering_speed (FLASH|TURBO|DEFAULT|QUALITY), style_type (AUTO|GENERAL|REALISTIC|DESIGN|FICTION), magic_prompt (AUTO|ON|OFF), num_images 1-8, seed, style_reference_images (files), character_reference_images (1 file).
- Edit (masked): `POST https://api.ideogram.ai/v1/ideogram-v3/edit`, multipart: image, mask (same size, **black = area to edit**, white = keep), prompt, plus the same optional fields (no negative_prompt).
- Response: `{ data: [{ url, seed, prompt, resolution, is_image_safe }] }`. URLs expire: download right away.
- The docs mark these as legacy with v2 successors (`/v2/image/generate/ideogram-3`, `/v2/image/inpaint/ideogram-3`); v1 still works.
- Browser CORS is not documented. If direct calls fail, run `node proxy/server.mjs` and set "API base" on the page to `http://localhost:8787`.

## Run it
Open `index.html` in a browser (or `npx serve .`, or GitHub Pages). Paste your Ideogram API key in the page. No build step.

## Rules
- **Never commit API keys** or put them in code, URLs, or localStorage. The page asks for the key at runtime and keeps it in memory only.
- `git pull` before you start. One branch per person or agent (`claude/...`, `codex/...`, `steffan/...`). Small PRs into `main`, merge often.
- Don't rewrite or reformat files you don't own; touch the smallest area you need.
- Plain HTML/CSS/JS, no frameworks, no build step.
- Before starting a chunk of work, add a line to "Who owns what" below and push it, so the other agent sees it.

## Who owns what
- Claude (Gregorio): `index.html`, `css/`, `js/`, `proxy/` first version (branch `claude/workflow-page`).
- Codex (Steffan): _claim your area here_ (suggestions: prompt tuning in `js/brands.js`, product images in `assets/`, demo outputs in `outputs/`, pitch/README).
