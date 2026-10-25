# Idea page (prerendered, with meta)

## Scope
Seed Idea `meja-buku` as data, route `/ideas/$slug` prerendered to static HTML with full meta and a Parts table. Proves the prerender ↔ client-only seam before any 3D.

## Not
3D canvas, Stock, Fit, URL params, share button, OG image generation (use one static `/og/default.png`), sitemap

## Tasks
1. Scaffold TanStack Start (TS strict, Tailwind, vitest); configure build prerender for `/` and every slug in the Idea registry; static output only.
   ✓ `npm run build` emits `index.html` and `ideas/meja-buku/index.html`
   ✓ no server function or server route exists in `src/`
2. Create `src/ideas/types.ts` (Idea, Param, Part, Step per PRODUCT entities) and `src/ideas/meja-buku.ts`:
   params `w` width 400–900 (600), `d` depth 250–400 (300), `h` height 250–450 (300); `t` = thickness.
   parts: top [w, 2t, d] ×1 step 3 · side [2t, h−2t, d] ×2 step 1 · back [w−4t, h−2t, t] ×1 step 2.
   each Part has `placements`, one `{ assembled, exploded }` per qty, each a `{pos, rot}` transform (pos = piece centre, mm); exploded pos offsets outward ≥ 150 mm from assembled.
   ✓ `parts(defaults, 5)` returns top size [600, 10, 300], side [10, 290, 300], back [580, 290, 5]
   ✓ every size value is an integer
3. Create registry `src/ideas/index.ts` (`ideas[]`, `getIdea(slug)`); `/ideas/$slug` loader throws notFound for unknown slug.
   ✓ `/ideas/nope` renders the 404 component
4. Add `head()` on `/ideas/$slug` from Idea data: title `<name> — Prakarya`, description = pitch, og:title, og:description, og:type=article, og:url and canonical = `${VITE_SITE_URL}/ideas/<slug>` (no query), og:image absolute, twitter:card=summary_large_image, html lang=id.
   ✓ built `ideas/meja-buku/index.html` contains each tag above with non-empty content
   ✓ og:image and og:url start with `https://`
5. Add JSON-LD `HowTo` script: name, description, supply (kardus, lem), tool (cutter, penggaris), step[] from Idea steps.
   ✓ built HTML has one `application/ld+json` script that parses as JSON with `@type: "HowTo"` and ≥ 3 steps
6. Render Idea name, pitch, load rating and a Parts table (label, qty, L×W×T mm) in HTML; `/` lists all Ideas linking to their pages.
   ✓ built HTML for meja-buku contains "600 × 300 × 10" (or equivalent formatting) without JS
   [human] page readable on 375 px width
