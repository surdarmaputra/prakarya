# Prakarya — v1

## Outcome
A visitor with leftover cardboard picks a home-item idea, sees it as an interactive 3D model sized to their own cardboard, and gets exact part measurements — replacing guesswork from static photos and videos.

## Actors
Visitor — anonymous; browses Ideas, sets Stock, views and inspects the model, copies a share link.
Crawler — link unfurlers and search bots; reads prerendered HTML only, never runs JS.

## Entities (exact names, used everywhere)
Idea      one DIY project: slug, name, pitch, Params, Parts fn, Steps, load rating. Static data in repo.
Param     adjustable Idea dimension: name, label, min, max, default (mm).
Part      one cut piece of an Idea: id, label, size [x,y,z], qty, Step, assembled + exploded transform.
Step      ordered assembly stage of an Idea; every Part belongs to one Step.
Stock     the Visitor's cardboard: minSheet [w,h], maxSheet [w,h], thickness (mm).
Fit       result of fitting an Idea to Stock: resolved Param values, final Parts (incl. split pieces), Joints, status.
Joint     overlap splice joining two pieces of a split Part.

FitStatus: fits | fits-with-joints | too-large

## v1 boundary
One route per Idea that unfurls correctly when shared and shows a 3D model sized to the Visitor's Stock, explodable into measured Parts.

IN   Idea catalog (static data; 1 seed Idea in slice 1, 5 by v1), 3D viewer (rotate, pinch, zoom), idle autorotate, tap Part → isolate + callout + measurements, detail panel, explode scrub, step mode, Stock input + Fit/split, Param sliders, URL state, copy-link share, prerendered per-Idea meta (OG, Twitter, canonical, JSON-LD HowTo), OG image script, sitemap + robots, responsive shell (left sidebar ↔ bottom sheet), no-WebGL fallback (Parts table)

OUT  accounts/auth, backend/DB/server functions, user-submitted Ideas, comments/ratings, analytics, drag-and-drop Parts, fold animations, box-dimension (L×W×H) input, printable cut template, PWA/offline, English UI, Web Share API sheet, WebGPU, physics/load simulation, per-share dynamic OG images

## Constraints
- No server at runtime; every URL is served by a static host.
- All dimensions are integer mm. Every displayed measurement derives from Fit — never typed into UI copy.
- Crawlers see full meta without JS; 3D runs client-only.
- Stock lives in localStorage, never in the URL. Param values, thickness and selected Part live in the URL.
- OG preview always shows the Idea at default Params.
- UI copy is Bahasa Indonesia.
- An Idea is published only after it has been physically built and load-tested; its load rating is shown.

## Slices
1. One Idea end to end: data + Fit, prerendered page with meta, Stock input, basic 3D viewer with tap-to-inspect   ← no accounts, so no tenancy; this slice proves the prerender ↔ client-only 3D seam instead
2. Explode scrub + step mode, Param sliders, URL state, copy-link share
3. Responsive shell polish, idle autorotate, OG image script, no-WebGL fallback
4. Polish 2: one lively design style with icons and micro animations, a 3D loading screen with real progress, autorotate 2 s after load, a floor grid, dialogs and sheets that stand out
5. Part joints: how Parts lock together, shown in the viewer and explained in the Steps
6. Content: 5 Ideas built and tested (meja buku, rak buku, kotak dokumen, kotak snack, kotak perkakas)
