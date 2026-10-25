# OG image, sitemap and robots

## Scope
Every Idea gets its own link preview image: a drawing of the model at default Params, generated at build time (ADR-006). Crawlers get a sitemap of every page and a robots.txt that points at it.

## Not
Per-share or per-Params OG images, screenshots of the WebGL canvas, a headless browser in the build, image files for Parts, OG images for the home page (it keeps `/og/default.png`), `hreflang`, search-engine submission

## Tasks
1. Add a pure, three-free `src/viewer/drawing.ts` that turns Fit pieces into an SVG string: an isometric drawing of the assembled model (explode 0), each box drawn as its visible faces with a flat cardboard fill per face direction and a darker outline, faces sorted back to front, scaled to fit a given box with padding. The same input always gives the same string.
   ✓ unit: a default meja-buku Fit gives an SVG with 3 visible faces per mesh; `w=800` gives a wider drawing than `w=600`; equal input → equal output
2. At build time, render a 1200 × 630 PNG per Idea to `og/<slug>.png` in the client output: the drawing from task 1 for the Idea at default Params and default Stock on the right, the Idea name and "Prakarya" on the left, rasterised with `@resvg/resvg-js` and a font file committed to the repo. Each Idea page's `og:image` points at its own file and gains `og:image:width` 1200 and `og:image:height` 630. Generated files are not committed.
   ✓ built output has `og/meja-buku.png`, a 1200 × 630 PNG
   ✓ the meja-buku page's `og:image` is `${VITE_SITE_URL}/og/meja-buku.png`; the home page keeps `/og/default.png`
   ✓ two builds produce byte-identical PNGs
3. Generate `sitemap.xml` and `robots.txt` at build time. The sitemap lists `/` and every `/ideas/<slug>` as absolute https URLs from `VITE_SITE_URL`, without query strings. robots.txt allows every crawler and ends with `Sitemap: ${VITE_SITE_URL}/sitemap.xml`.
   ✓ built `sitemap.xml` has exactly the `/` and `/ideas/meja-buku` locations, both starting with `https://`
   ✓ built `robots.txt` has the absolute `Sitemap:` line
