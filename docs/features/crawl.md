# OG image, sitemap and robots

## Scope
Every Idea gets its own link preview image per language: a drawing of the model at default Params, generated at build time (ADR-006). Every home and Idea page in both languages carries `hreflang` alternates and `og:locale`, and crawlers get a sitemap of every page in both languages and a robots.txt that points at it.

## Not
Per-share or per-Params OG images, screenshots of the WebGL canvas, a headless browser in the build, image files for Parts, OG images for the home page (it keeps `/og/default.png`), search-engine submission

## Tasks
1. Add a pure, three-free `src/viewer/drawing.ts` that turns Fit pieces into an SVG string: an isometric drawing of the assembled model (explode 0), each box drawn as its visible faces with a flat cardboard fill per face direction and a darker outline, faces sorted back to front, scaled to fit a given box with padding. The same input always gives the same string.
   ✓ unit: a default meja-buku Fit gives an SVG with 3 visible faces per mesh; `w=800` gives a wider drawing than `w=600`; equal input → equal output
2. At build time, render a 1200 × 630 PNG per Idea per language in the client output: `og/<slug>.png` with the Indonesian Idea name and `og/en/<slug>.png` with the English name. The drawing from task 1 for the Idea at default Params and default Stock is on the right, the Idea name and "Prakarya" on the left, rasterised with `@resvg/resvg-js` and a font file committed to the repo. Each Idea page's `og:image` points at its language's file (`${VITE_SITE_URL}/og/<slug>.png` for Indonesian, `${VITE_SITE_URL}/og/en/<slug>.png` for English) and gains `og:image:width` 1200 and `og:image:height` 630; the home page keeps `/og/default.png` in both languages. Generated files are not committed.
   ✓ built output has `og/meja-buku.png` and `og/en/meja-buku.png`, both 1200 × 630 PNGs
   ✓ the meja-buku page's `og:image` is `${VITE_SITE_URL}/og/meja-buku.png`, the English page's is `${VITE_SITE_URL}/og/en/meja-buku.png`; the home page keeps `/og/default.png`
   ✓ two builds produce byte-identical PNGs
3. Generate `sitemap.xml` and `robots.txt` at build time. The sitemap lists `/`, `/en` and every `/ideas/<slug>` and `/en/ideas/<slug>` as absolute https URLs from `VITE_SITE_URL`, without query strings. robots.txt allows every crawler and ends with `Sitemap: ${VITE_SITE_URL}/sitemap.xml`.
   ✓ built `sitemap.xml` has exactly the home and meja-buku locations in both languages, all starting with `https://`
   ✓ built `robots.txt` has the absolute `Sitemap:` line
4. Every home and Idea page in both languages has three `<link rel="alternate">` tags: `hrefLang="id"`, `hrefLang="en"` and `hrefLang="x-default"` (the Indonesian URL), all absolute https URLs from `VITE_SITE_URL` without a query, plus `og:locale` (`id_ID` / `en_US`) and `og:locale:alternate` for the other language. The HowTo JSON-LD carries `inLanguage` (`id` / `en`) and its supplies, tools and Joint labels follow the language.
   ✓ unit: English HowTo supplies "Cardboard" and "Glue", tools "Utility knife" and "Ruler", and English Joint labels
   ✓ built home and meja-buku pages in both languages carry the same three alternates; English pages have `og:locale` `en_US` and their own image
