# ADR-006: Per-Idea OG image drawn as SVG at build time
Status: accepted
Triggers: og image, open graph image, preview image, og:image, resvg, png, drawing, isometric, build script

Rule: Each Idea's OG image is generated during `npm run build`: a three-free function renders the Idea's default-Params Fit as an isometric SVG, and `@resvg/resvg-js` rasterises it with a committed font file to `og/<slug>.png` (1200 × 630) in the client output. No browser, WebGL or network is used, and the output is deterministic. The same SVG function draws the no-WebGL fallback.

Why: link previews must show the actual Idea, and a static host has no server to render them on demand. An SVG pipeline runs in plain Node on any CI or static-host build image, is fast and reproducible, and reuses one drawing for the fallback.

Rejected: headless-browser screenshots of the canvas (needs Chromium and a GPU-less WebGL path in every build, slow, non-deterministic), committed hand-made PNGs (go stale when an Idea changes), on-demand image functions (needs a runtime server, ADR-002)

Reversible: yes
