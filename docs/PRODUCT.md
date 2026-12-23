# Prakarya — v1

## Outcome
A visitor with leftover cardboard picks a home-item idea, sees it as an interactive 3D model sized to their own cardboard, and gets exact part measurements — replacing guesswork from static photos and videos.

## Actors
Visitor — anonymous; browses Ideas, sets Stock, views and inspects the model, copies a share link.
Crawler — link unfurlers and search bots; reads prerendered HTML only, never runs JS.

## Entities (exact names, used everywhere)
Idea      one DIY project: slug, name, pitch, Params, Parts fn, Joints, Steps, Usage fn, target load + load case, Structure fn. Static data in repo.
Param     adjustable Idea dimension: name, label, min, max, default (mm).
Part      one cut piece of an Idea: id, label, size [x,y,z] (body), qty, Step, assembled + exploded transform, features (tabs and slots of its Joints).
Step      ordered assembly stage of an Idea; every Part and every Joint belongs to one Step.
Joint     how two Parts are fixed together: method (tab-slot | slot-lock | glue | tie), Part a, Part b, Step, how-to text. Its tabs and slots are features on those Parts.
Stock     the Visitor's cardboard: minSheet [w,h], maxSheet [w,h], thickness (mm).
Fit       result of fitting an Idea to Stock: resolved Param values, final Parts (incl. split pieces, each with cut size, features and layers), Splices, status.
Splice    50 mm overlap joining two pieces of a split Part.
Usage     how a finished Idea is used: its Openings (Parts that move together to open it, e.g. a lid) and its Items, for given Params and thickness (ADR-008).
Item      one thing an Idea holds in its Usage: kind (book, mug, folder…), size, resting pose, colour, path in and out.
Member    one load-bearing role in an Idea's structure: a Part as plate, rib or panel, or a Joint's tabs, with the share of the load it carries (ADR-009).
LoadRating the load an Idea holds for given Params and thickness: the weakest check over its Members (ADR-009).

FitStatus: fits | fits-with-splices | too-large

## v1 boundary
One route per Idea that unfurls correctly when shared and shows a 3D model sized to the Visitor's Stock, explodable into measured Parts.

IN   Idea catalog (static data; 1 seed Idea in slice 1, 5 by v1), 3D viewer (rotate, pinch, zoom), idle autorotate, tap Part → isolate + callout + measurements, detail panel, explode scrub, step mode, Stock input + Fit/split, Param sliders, URL state, copy-link share, prerendered per-Idea meta (OG, Twitter, canonical, JSON-LD HowTo), OG image script, sitemap + robots, responsive shell (left sidebar ↔ content in page flow under the canvas on a phone), floating viewer toolbar (Urai, zoom, reset view), Idea dock, usage simulation (scripted and realistic: open, put Items in the way a person would, take them out the same way, close), no-WebGL fallback (isometric drawing), Part Joints (tabs and slots in the model, the cut list and the Steps), computed load rating (static checks of each Idea's structure for the Visitor's Params and thickness, explained on the page), layers per Part chosen from the thickness so thin cardboard works

OUT  accounts/auth, backend/DB/server functions, user-submitted Ideas, comments/ratings, analytics, drag-and-drop Parts, fold animations (folding flat cardboard), box-dimension (L×W×H) input, printable cut template, PWA/offline, Web Share API sheet, WebGPU, physics or dynamic load simulation, finite-element analysis, per-share dynamic OG images

## Constraints
- No server at runtime; every URL is served by a static host.
- All dimensions are integer mm. Every displayed measurement derives from Fit — never typed into UI copy.
- Crawlers see full meta without JS; 3D runs client-only.
- Stock lives in localStorage, never in the URL. Param values, thickness and selected Part live in the URL.
- OG preview always shows the Idea at default Params.
- UI copy is Bahasa Indonesia by default and English under `/en` (ADR-010).
- An Idea's load rating is computed from its structure, never typed (ADR-009). An Idea is published only after it has been physically built and load-tested at its target load, on thin and on standard cardboard; its rating is shown.
- Parts join with cardboard-only locks (tab-slot, slot-lock) wherever they can hold; glue or a tie only where a lock cannot, and the Joint text says so.

## Slices
1. One Idea end to end: data + Fit, prerendered page with meta, Stock input, basic 3D viewer with tap-to-inspect   ← no accounts, so no tenancy; this slice proves the prerender ↔ client-only 3D seam instead
2. Explode scrub + step mode, Param sliders, URL state, copy-link share
3. Responsive shell polish, idle autorotate, OG image script, no-WebGL fallback
4. Polish 2: one lively design style with icons and micro animations, a 3D loading screen with real progress, autorotate 2 s after load, a floor grid, dialogs and sheets that stand out
5. Part joints: every Idea shows how its Parts lock together, in the 3D model, the cut list and the Steps (meja-buku first)
6. Content: 5 Ideas built and tested (meja buku, rak buku, kotak dokumen, kotak snack, kotak perkakas)
7. Viewer UX: the phone page scrolls in plain flow, the 3D controls float in the viewer, a dock links every Idea, and a usage simulation shows what each Idea is for
8. Structure: every Idea's load rating is computed from its Parts and follows the Params and the thickness, and every Idea holds its target load on thin (2 mm) cardboard as well as thick
