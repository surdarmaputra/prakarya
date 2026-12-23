# Milestones

Phases follow the slices in [PRODUCT.md](../PRODUCT.md). Tick an item only when it is merged and its ✓ checks pass. Builder: **D1** = Homelab Dipsy Flazz, **D2** = Homelab Dipsy Flazz 2 (opencode; all new work). **S** = Homelab Sonny Five (Claude), used only for P1-01 and P1-05, which had already started before the switch.

## P1 — One Idea end to end (slice 1)

Feature specs: [idea-page](../features/idea-page.md), [fit](../features/fit.md), [stock-input](../features/stock-input.md), [viewer](../features/viewer.md).

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P1-01 Scaffold | idea-page 1; CI script + workflow; shared types; dev port 4310 | S | — |
| 2 | - [x] P1-02 Seed Idea data | idea-page 2, 3 (registry only) | D1 | P1-01 |
| 2 | - [x] P1-03 Stock store + form | stock-input 1, 2 | D2 | P1-01 |
| 3 | - [x] P1-04 Idea page + Parts table | idea-page 3 (route, 404), 6 | D1 | P1-02 |
| 3 | - [x] P1-05 Fit | fit 1–4 | S | P1-02 |
| 4 | - [x] P1-06 Meta + JSON-LD | idea-page 4, 5 | D2 | P1-04 |
| 4 | - [x] P1-07 Viewer core | viewer 1, 2 | D1 | P1-04, P1-05 |
| 5 | - [x] P1-08 Fit on Idea page | stock-input 3 | D2 | P1-03, P1-06, P1-07 |
| 6 | - [x] P1-09 Tap to inspect | viewer 3 | D1 | P1-08 |
| 7 | - [x] P1-10 Detail panel + WebGL fallback | viewer 4, 5 | D2 | P1-09 |

Phase exit `[human]`: Idea page readable at 375 px; Stock form usable one-handed; pinch and rotate on iOS Safari and Android Chrome.

## P2 — Explore and share (slice 2)

Feature specs: [explore](../features/explore.md), [url-state](../features/url-state.md). Owner gate: the specs are approved before the first builder starts.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P2-01 URL Params + thickness | url-state 1, 2 | D2 | P1-08 |
| 1 | - [x] P2-02 Explode scrub (adds `@radix-ui/react-slider`) | explore 1 | D1 | P1-10 |
| 2 | - [x] P2-03 Selected Part in URL | url-state 3 | D1 | P2-01, P2-02 |
| 2 | - [x] P2-04 Param sliders | url-state 4 | D2 | P2-01, P2-02 |
| 3 | - [x] P2-05 Step mode | explore 2 | D1 | P2-02, P2-03 |
| 3 | - [x] P2-06 Copy-link share | url-state 5 | D2 | P2-04 |
| 4 | - [x] P2-07 Share dialog (owner change at phase exit) | url-state 5 | D2 | P2-06 |

Phase exit `[human]`: sliders, explode and step controls usable with a thumb at 375 px; scrubbing smooth on a phone; a copied link opens the same model in another browser.

## P3 — Polish (slice 3)

Feature specs: [shell](../features/shell.md), [crawl](../features/crawl.md), [viewer-polish](../features/viewer-polish.md); [ADR-006](../decisions/adr-006-og-image-build.md). Owner gate: the specs are approved before the first builder starts.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P3-01 Responsive shell | shell 1–3 | D1 | P2-06 |
| 1 | - [x] P3-02 Isometric drawing | crawl 1 | D2 | P2-07 (D2 lane) |
| 2 | - [x] P3-03 OG image at build (adds `@resvg/resvg-js`) | crawl 2 | D2 | P3-02 |
| 2 | - [x] P3-04 Idle autorotate | viewer-polish 1 | D1 | P3-01 |
| 3 | - [x] P3-05 Sitemap + robots | crawl 3 | D2 | P3-03 |
| 3 | - [x] P3-06 No-WebGL drawing | viewer-polish 2 | D2 | P3-01, P3-02 |

Phase exit `[human]`: the shell reads well at 375 px and on a desktop; the pinned canvas stays usable while sliders move; autorotate is smooth and stops on touch; the OG image (attached to the phase-exit comment) is legible as a link-preview thumbnail.

## P4 — Polish 2 (slice 4)

Feature spec: [polish-2](../features/polish-2.md) (amends [viewer-polish](../features/viewer-polish.md) task 1). The Warm craft tokens, shared classes and `lucide-react` merged with the spec. The owner delegated the style choice, so there is no spec gate.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P4-01 Page style + icons | polish-2 1 | D1 | P3-06 |
| 1 | - [x] P4-02 Dialogs and sheets | polish-2 2 | D2 | P3-06 |
| 2 | - [x] P4-03 Loading screen + autorotate start | polish-2 3, viewer-polish 1 | D1 | P4-01 |
| 2 | - [x] P4-04 Viewer controls | polish-2 4 | D2 | P4-02 |
| 3 | - [x] P4-05 Floor grid | polish-2 5 | D2 | P4-03 |

Files per item, disjoint within a stage: P4-01 `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/components/idea-page/{IdeaPage,ParamSliders,FitSummary,PartsTable,ThicknessFromLink}.tsx`; P4-02 `src/components/idea-page/ShareLink.tsx`, `src/stock/StockForm.tsx`, `src/viewer/DetailPanel.tsx`; P4-03 `src/viewer/{LazyViewer,Viewer,Autorotate}.tsx`, `src/viewer/autorotate{,.test}.ts`, new `src/viewer/{loading,loading.test}.ts` and `src/viewer/ViewerLoading.tsx`; P4-04 `src/viewer/{ExplodeSlider,StepControls,Callout}.tsx`; P4-05 `src/viewer/Viewer.tsx`. A P5 item that touches one of these files waits until the P4 item that owns it has merged.

Phase exit `[human]`: at 375 px and on a desktop the UI reads as one lively, classy style with icons on its buttons; buttons, dialogs and sheets move a little and stay still with reduced motion; the loading screen counts up to 100 % before the model shows and autorotate starts 2 s later; the desktop detail panel sits clear of the canvas corner; the phone share sheet and Part detail sheet stand out from the page; the floor grid is light.

## P5 — Part joints (slice 5)

Feature spec: [joints](../features/joints.md); [ADR-007](../decisions/adr-007-part-joints.md). Owner gate: the spec is approved before the first builder starts. P5 shares D1 and D2 with P4; "Depends on" includes the P4 items that own a file the P5 item touches (P4 files list above), and the lead may swap lanes to keep both builders busy.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P5-01 Rename Joint → Splice | joints 1 | D1 | P4-01 |
| 2 | - [x] P5-02 Joint data + meja-buku Joints | joints 2 | D1 | P5-01 |
| 3 | - [x] P5-03 Fit on cut size | joints 3 | D1 | P5-02 |
| 3 | - [x] P5-04 Steps explain their Joints | joints 4 | D2 | P5-02, P4-01, P4-03, P4-04, P4-05 |
| 4 | - [x] P5-05 Jointed meshes in the viewer | joints 5 | D1 | P5-03, P5-04 |
| 4 | - [x] P5-06 Cut list with layers, tabs and slots | joints 6 | D2 | P5-03, P5-04, P4-02 |

Phase exit `[human]`: meja-buku shows every tab and slot in the viewer (exploded, selected and per Step), each Step says how its Joints are made, and the cut list gives every tab and slot with its position; the owner then cuts and assembles it from the guide alone and load-tests it.

## P6 — Content (slice 6)

Feature spec: [content](../features/content.md). Every new Idea uses only `tab-slot` Joints, which the P5 geometry test checks. Owner gates:
- The spec is approved before the first builder starts. The owner approved the Ideas on LES-271, and the Joints follow the P5 spec.
- Each Idea is physically built and load-tested before it is published (content → Publishing).

Builders ship every new Idea as a draft. P6-02 and P6-03 both add one `catalog` line to `src/ideas/index.ts`, and the lead resolves that one-line conflict when merging the second.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P6-01 Draft registry + Rak Buku | content 1, 2 | D1 | P5-06 |
| 2 | - [x] P6-02 Kotak Dokumen | content 3 | D1 | P6-01 |
| 2 | - [x] P6-03 Kotak Snack | content 4 | D2 | P6-01 |
| 3 | - [x] P6-04 Kotak Perkakas | content 5 | D2 | P6-03 |

Published (owner-approved on LES-271): meja-buku, rak-buku, kotak-dokumen, kotak-snack, kotak-perkakas. The owner approved publishing the four new Ideas before a physical load test. P9 replaces their typed `loadRatingKg` with a computed rating; the load test now follows content → Publishing.

Phase exit `[human]`: on the dev server, each new Idea renders, fits a default kardus, and its Steps and Joint pictures read in order.

## P7 — Deploy

Feature spec: [deploy](../features/deploy.md). Netlify serves the prerendered pages as static files and the app shell as `404.html` for unknown URLs. The site is `https://brosur-prakarya.netlify.app`, deployed only by the manual `Deploy` GitHub workflow (owner decision on LES-289); Netlify's Git builds and deploy previews are off. Owner gates: the Netlify site (deploy task 3, done) and the repository secrets (deploy task 5). P7-01 and P7-02 touch disjoint files and run in parallel; the lead resolves the adjacent-row tick conflict when merging the second.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P7-01 404 shell + root not-found | deploy 1 | D1 | P6-04 |
| 1 | - [x] P7-02 `netlify.toml` + cache headers | deploy 2 | D2 | P6-04 |
| 2 | - [x] P7-03 Manual deploy workflow | deploy 4 | D1 | P7-02 |

Files per item: P7-01 `vite.config.ts`, `src/routes/__root.tsx`, new `tests/dist/not-found.test.ts`; P7-02 new `netlify.toml`, new `tests/dist/netlify.test.ts`; P7-03 new `.github/workflows/deploy.yml`, `netlify.toml`, `tests/dist/netlify.test.ts`, `src/lib/siteUrl.ts`, `.env.example`.

Phase exit `[human]` (on the live URL, after deploy task 5): each Idea page loads; `/ideas/nope` shows the 404 page; view-source shows an https canonical and `og:image` on `brosur-prakarya.netlify.app`; `sitemap.xml` lists the five Ideas; a link preview unfurls with the Idea's OG image; a push to `main` creates no Netlify deploy.

## P8 — Viewer UX (slice 7)

Feature specs: [viewer-ux](../features/viewer-ux.md) (amends [shell](../features/shell.md) tasks 1 and 2), [usage](../features/usage.md); [ADR-008](../decisions/adr-008-usage.md). Owner request on LES-292. The viewer-ux spec follows the owner's instructions, so it has no spec gate. Owner gate: the usage spec and ADR-008 (new entities `Usage` and `Item`) are approved before P8-04 starts. Each item waits for the item that owns a file it touches.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P8-01 Phone layout in page flow | viewer-ux 1 | D1 | P7-02 |
| 1 | - [x] P8-04 Usage data + pose | usage 1 | D2 | usage spec approved |
| 2 | - [x] P8-02 Floating viewer toolbar (adds `@radix-ui/react-tooltip`) | viewer-ux 2 | D1 | P8-01 |
| 3 | - [x] P8-03 Idea dock | viewer-ux 3 | D2 | P8-01, P8-02 |
| 3 | - [x] P8-05 Usage playback in the viewer | usage 2 | D1 | P8-02, P8-04 |
| 4 | - [x] P8-06 Toolbar shape and dock hover shadow (owner feedback) | viewer-ux 2, 3 | D1 | P8-02, P8-03 |
| 5 | - [x] P8-07 Realistic Usage data and paths (owner feedback) | usage 3 | D2 | P8-04 |
| 6 | - [x] P8-08 Items drawn as the real things (owner feedback) | usage 4 | D1 | P8-07 |

Files per item: P8-01 `src/components/idea-page/IdeaPage.tsx`, `src/viewer/{Viewer,LazyViewer,ViewerLoading}.tsx`, `src/routes/__root.tsx`, `src/styles.css`; P8-02 `src/viewer/{Viewer,ExplodeSlider,Autorotate}.tsx`, new `src/viewer/ViewerToolbar.tsx`, new `src/components/ui/Tooltip.tsx`, `package.json`, `package-lock.json`; P8-03 new `src/components/dock/{IdeaDock.tsx,ideaIcons.ts,ideaIcons.test.ts}`, `src/routes/ideas.$slug.tsx`, `src/styles.css`, `tests/dist/idea-page.test.ts`; P8-04 `src/ideas/types.ts`, the five Idea files in `src/ideas/`, new `src/ideas/usage.test.ts`, new `src/viewer/{usage,usage.test}.ts`; P8-05 `src/viewer/{Viewer,ViewerToolbar,StepControls,Autorotate,LazyViewer}.tsx`, `src/viewer/cardboardMaterial.ts`, new `src/viewer/UsageItems.tsx`, `src/components/idea-page/IdeaPage.tsx`; P8-07 `src/ideas/types.ts`, the five Idea files in `src/ideas/`, `src/ideas/usage.test.ts`, `src/viewer/{usage,usage.test}.ts`, `src/viewer/UsageItems.tsx` and `src/viewer/cardboardMaterial.ts` (type follow-up only); P8-08 new `src/viewer/{itemShapes,itemShapes.test}.ts`, `src/viewer/UsageItems.tsx`, `src/viewer/cardboardMaterial.ts`.

Phase exit `[human]`: on a phone the Idea page scrolls smoothly and never reloads on a scroll; the toolbar buttons are easy to hit and show tooltips on a desktop; the dock moves between Ideas and feels like the macOS Dock; each Idea's usage simulation makes clear what it is for and how it opens, every Item reads as the real thing, and nothing passes through the model.

## P9 — Structure (slice 8)

Feature spec: [structure](../features/structure.md); [ADR-009](../decisions/adr-009-load-rating.md); calculation guideline [LOAD-RATING](../LOAD-RATING.md). Owner request and assessment on LES-305. The owner approved the spec and ADR-009 (new entities `Member` and `LoadRating`, `loadRatingKg` removed) on LES-305 and asked for one central calculation guideline. Stages 3 and 4 run two lanes on disjoint files; each lane waits for the item that owns a file it touches.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P9-01 Structure engine | structure 1 | D1 | spec approved |
| 2 | - [x] P9-02 Idea structure data + computed rating | structure 2 | D2 | P9-01 |
| 3 | - [x] P9-03 Rating explained on the page | structure 3 | D1 | P9-02 |
| 3 | - [x] P9-04 Meja Buku on thin cardboard | structure 4 | D2 | P9-02 |
| 4 | - [x] P9-05 Rak Buku on thin cardboard | structure 5 | D1 | P9-02 |
| 4 | - [x] P9-06 Kotak Perkakas on thin cardboard | structure 6 | D2 | P9-02 |
| 5 | - [x] P9-07 Kotak Dokumen + Kotak Snack, catalog guard | structure 7 | D1 | P9-04, P9-05, P9-06 |

Files per item: P9-01 new `src/structure/{board,rate,rate.test}.ts`, `src/ideas/types.ts`, `src/fit/fit.ts`; P9-02 `src/ideas/types.ts`, the five Idea files in `src/ideas/`, new `src/ideas/structure.test.ts`, `src/structure/rate.ts`, `src/lib/format{,.test}.ts`, `src/components/idea-page/IdeaPage.tsx`, `tests/dist/idea-page.test.ts`; P9-03 new `src/components/idea-page/LoadRating.tsx`, `src/components/idea-page/IdeaPage.tsx`, `src/structure/rate.ts`, `tests/dist/idea-page.test.ts`; P9-04 `src/ideas/meja-buku{,.test}.ts`; P9-05 `src/ideas/rak-buku{,.test}.ts`; P9-06 `src/ideas/kotak-perkakas{,.test}.ts`; P9-07 `src/ideas/kotak-dokumen{,.test}.ts`, `src/ideas/kotak-snack{,.test}.ts`, `src/ideas/structure.test.ts`.

Phase exit `[human]`: on the dev server each Idea's "Beban maksimal" follows the sliders and the thickness, "Cara menghitung" names the Part that limits it, and at 2 mm every Idea still reaches its target with more layers in the cut list; the owner builds Meja Buku and one box from 2 mm delivery cardboard and from 5 mm cardboard and load-tests them (content → Publishing).

## P10 — Wardrobe (slice 9)

Feature spec: [wardrobe](../features/wardrobe.md). Owner request on LES-313: a place for too many clothes in the room. The owner asked on LES-375 to publish it before its physical load test, as with the four P6 Ideas on LES-271; `lemari-pakaian` is in `PUBLISHED`, and the load test still follows content → Publishing. It is the first Idea to add an Item kind (`shirt`) since P8.

| Stage | Item | Scope (spec tasks) | Builder | Depends on |
| --- | --- | --- | --- | --- |
| 1 | - [x] P10-01 Lemari Pakaian + folded-clothes Item | wardrobe 1, 2 | D1 | P9-07 |

Files per item: P10-01 new `src/ideas/lemari-pakaian{,.test}.ts`, `src/ideas/index.ts`, `src/ideas/types.ts`, `src/viewer/itemShapes{,.test}.ts`, `src/components/dock/ideaIcons.ts`, `docs/features/{wardrobe,usage}.md`.

Phase exit `[human]`: on the dev server `/ideas/lemari-pakaian` renders, fits the default kardus without splices, its Steps and Joint pictures read in order, and the usage simulation puts folded clothes on every shelf; the owner builds it at the default size from 2 mm and 5 mm cardboard and load-tests 6 kg (content → Publishing), then reports on this issue.

## P11 — Bilingual (slice 10)

- [x] P11-01 Foundation

- [x] P11-02 Idea page text

- [ ] P11-03 English Ideas

- [ ] P11-04 Viewer, stock and shell text

- [ ] P11-05 SEO and preview images
