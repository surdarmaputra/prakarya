# Prakarya — build rules

Client-only web app: DIY guides for reusing household cardboard (kardus). Each Idea shows a 3D model sized to the Visitor's cardboard, with exact Part measurements. UI copy in Bahasa Indonesia by default and English under `/en` (ADR-010).

## Entities (exact names, no synonyms)
Idea · Param · Part · Step · Joint · Stock · Fit · Splice · Usage · Item · Member · LoadRating
Idea has many Param, Part, Joint, Step, and one Usage. Part and Joint each belong to one Step.
Joint fixes Part a to Part b: tab-slot | slot-lock | glue | tie. Its tabs and slots are `features` on those Parts (ADR-007).
Fit = fit(Idea, Param values, Stock) → resolved Params, Parts (split pieces included, with cut size, features, layers), Splices, FitStatus.
Splice joins two pieces of a split Part with a 50 mm overlap.
Usage = usage(p, t) → Openings (Parts that move together to open the Idea, as mm offset paths) + Items (things it holds, each of a kind drawn from primitive pieces, resting on a Part or another Item, with its own path in and out) (ADR-008).
LoadRating = rate(Idea, Param values, t, spliced Parts) → the weakest check over the Idea's Members from structure(p, t): plate, rib, panel or a Joint's tabs. How to compute it, for any Idea: `docs/LOAD-RATING.md` (ADR-009).
FitStatus: fits | fits-with-splices | too-large
All dimensions: integer millimetres.

## Always
- Stack: TanStack Start (React, Vite, TypeScript strict), three + @react-three/fiber v9 + @react-three/drei, default WebGLRenderer, zustand, zod, Tailwind + Radix + vaul, lucide-react icons, @use-gesture/react, maath/easing, vitest.
- Build prerenders static HTML for `/` and every `/ideas/$slug`, each with full `head()` meta (title, description, og:*, twitter:card summary_large_image, canonical, JSON-LD HowTo). og:url, canonical and og:image are absolute https URLs from `VITE_SITE_URL`; canonical has no query string.
- 3D Canvas renders client-only: `<ClientOnly>` + lazy import. Prerendered HTML holds name, pitch, load rating, a Parts table and the Steps with their Joints.
- Each Idea is one file `src/ideas/<slug>.ts`: `{ slug, name, pitch, targetKg, loadCase, params, parts(p, t), joints, steps, usage(p, t), structure(p, t) }`. `parts()`, `usage()` and `structure()` are pure and share one `layers(p, t)`. The load rating is computed by `rate()` in `src/structure/`, never typed. A piece's mesh is its body box minus its slots plus its tab boxes, built from boxes and merged (ADR-007); scene unit 1 = 1 mm, root group scaled 0.001.
- Joints lock with cardboard alone (tab-slot, slot-lock) wherever that holds; glue or tie only where it cannot, said in the Joint text. Every tab sits inside its slot when assembled (`src/ideas/joints.test.ts`).
- `fit()` lives in `src/fit/`, is pure, and imports nothing from React, three or browser APIs. Every sheet check uses a Part's cut size (body + tabs). Rules: clamp Params to min/max → while a Part doesn't fit maxSheet (two largest dims, either orientation) shrink the largest offending Param by 10 mm, not below min → still oversize: split along longest dim into equal pieces ≤ maxSheet, 50 mm overlap + one Splice per seam, features clipped to each piece → pieces not fitting minSheet get `needsLargeSheet`.
- Stock in localStorage key `prakarya.stock.v1` (try/catch, defaults on failure). Defaults: minSheet [300, 200], maxSheet [800, 600], thickness 5.
- Dev server: port 4310 (`strictPort`), bound to all interfaces so it is reachable over Tailscale.
- Param values, thickness `t` and selected `part` go in URL search params validated by zod; invalid → default. Share = copy current URL.
- Every displayed measurement comes from Fit.
- Canvas: `frameloop="demand"`, `dpr={[1,2]}`, one shared cardboard material (canvas-generated, no image file) plus one flat Joint highlight material and one flat material per Item colour and per fixed Item piece colour, baked ContactShadows only.
- Mobile < 768 px: dialogs (share, Stock, Part detail) become vaul bottom sheets; the Idea content stays in page flow under the canvas.
- WebGL unavailable → show an isometric drawing of the Fit instead of the Canvas.

## Never
- accounts, auth, backend, database, server functions, server routes, API routes
- GLB/GLTF model files or image textures for Parts or Items
- WebGPU renderer, realtime shadows, physics or finite elements (the usage simulation is a scripted timeline, ADR-008; the load rating is closed-form static checks, ADR-009)
- Stock in the URL
- user-submitted Ideas, comments, ratings, analytics
- drag-and-drop Parts or Items, fold animations (folding flat cardboard), box L×W×H input, printable cut template, PWA, Web Share API sheet, dynamic per-share OG images
- 2D bin-packing or uniform scaling in Fit
- entity not listed above

## Features — build in this order, one at a time
1. Idea page
   Scaffold; seed Idea `meja-buku` (width 400–900 def 600, depth 250–400 def 300, height 250–450 def 300; parts: top [w, 2t, d] ×1 step 3, side [2t, h−2t, d] ×2 step 1, back [w−4t, h−2t, t] ×1 step 2; exploded pos ≥ 150 mm outward; P5 moves the sides in and the back forward for its Joints, see `docs/features/joints.md`). Route `/ideas/$slug` prerendered with meta, JSON-LD HowTo, Parts table; `/` lists Ideas; unknown slug → 404. og:image = `/og/default.png` for now.
   verify: build emits `ideas/meja-buku/index.html`, view-source shows og/twitter/canonical/JSON-LD tags, table shows 600 × 300 × 10 without JS, `/ideas/nope` is 404
   not: 3D, Stock, Fit, URL params, share button, OG generation, sitemap

2. Fit
   Pure `fit()` per Always rules, with vitest unit tests.
   verify: `npm test` green; defaults + maxSheet [500,400] → width ≤ 500; maxSheet [300,300] → top split in 2 with 1 Splice, fits-with-splices; maxSheet [200,100] → too-large; minSheet [300,200] → top needsLargeSheet
   not: UI, sheet count, flute direction

3. Stock input
   Stock form (popover desktop / bottom sheet mobile), integers, min ≤ max per axis, thickness 2–15; persisted. Idea page computes Fit client-side, shows FitStatus badge (Pas / Pas dengan sambungan tumpang / Terlalu besar), Splice count, "perlu kardus besar" badge.
   verify: values survive reload, invalid min/max blocked, maxSheet [500,400] shrinks table width, no-JS HTML still shows defaults
   not: Param sliders, URL params, box input

4. Viewer
   Client-only Canvas, one mesh per Fit piece, CameraControls (rotate, pinch, zoom, pan, fitToBox). Tap piece → focus it, others opacity 0.15, Html callout + dimension lines; detail panel (right desktop / bottom sheet mobile); tap empty or Esc → deselect. WebGL fallback to table.
   verify: no canvas in built HTML, mesh count = piece count, callout matches Fit size, pinch/rotate on iOS + Android, WebGL off → table
   not: explode, step mode, autorotate, drag-and-drop, OG screenshots

## If unclear
Ask. Don't invent a feature to fill the gap.
