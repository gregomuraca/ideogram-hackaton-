# How to "learn" a new brand

The workflow has two stages:

1. **Learn**: turn a brand's website, campaigns and product pages into a structured **brand profile** (JSON). This is done once per brand, by an agent (Claude or Codex) or by hand.
2. **Generate**: the page compiles every prompt from that profile plus fixed templates, with a fixed seed, fixed aspect ratio, the same style reference images and the chosen model as a character reference. Same recipe in, same images out. Then the QA checklist from the profile.

## Learn step (agent prompt)
Give your agent the brand's site and a few product page URLs, then paste:

> Study <brand>'s product pages and campaign imagery. Write a brand profile JSON with exactly the shape of `BRANDS.reformation` in `js/brands.js` (name, tagline, mood, palette, rules, defaults.model, defaults.products, shots with prompt templates using {MODEL} {TOP} {P1} {P2} {SHOES} {SETTING}, settings, model template with {AGE} {ETHNICITY} {BODY} {HAIR}, editPrompt with {DESC}, negative, qa). Describe lighting, background, framing, poses, casting, color grading and in-situ settings concretely. Save it as `brand/<brand>.json`.

Then on the page: **2. Brand style guide → Load brand profile (JSON)**, and add 1 to 3 real brand photos as style references.

`brand/reformation-style-guide.md` is the human-readable source for the Reformation profile.
