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

Explode scrub, step mode, Param sliders, URL state, copy-link share. Feature specs are drafted by the lead at P1 exit and approved by the owner.

## P3 — Polish (slice 3)

Responsive shell polish, idle autorotate, OG image script, sitemap + robots, no-WebGL fallback polish. Specs drafted at P2 exit.

## P4 — Content (slice 4)

Five Ideas: meja buku, rak buku, kotak dokumen, kotak snack, kotak perkakas. Owner gate: each Idea is physically built and load-tested before it is published.

## P5 — Deploy

Netlify static deploy with a 404 → shell rewrite and a real `VITE_SITE_URL`. Owner gate: Netlify account and site settings.
