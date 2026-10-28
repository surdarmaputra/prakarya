# Error page (404 and any other failure)

## Scope
One error page shared by every dead end: an unknown URL, an unknown Idea slug and any runtime failure below the root route. A centred cardboard-box skeleton turns slowly above the status code, a big title, one line of text and the way out. Copy is Bahasa Indonesia and follows the "Warm craft" style; the header and the rest of the app stay untouched on the not-found variants.

The illustration is markup plus CSS 3D transforms, not a Canvas: a 404 must paint at once, so it adds no three.js/fiber chunk, no image and no GLB. It is decorative (`aria-hidden`), the text carries the meaning, and the one `prefers-reduced-motion` rule in `styles.css` freezes it.

## Not
A three.js/R3F Canvas on an error page, an image or GLB, an illustration per error code, a per-Idea 404 page, error reporting or retry loops, English copy, a new route

## Tasks
1. Shared `src/components/error/ErrorPage.tsx` (code, title, message, actions) and `ErrorArt.tsx` (six cube faces, dashed missing lid, two floating tabs, ground shadow). The `.error-*` classes and their transform-only keyframes live in `styles.css`, using the Warm craft tokens. The page centres itself in the viewport below the 56 px header and stacks its actions on a phone.
   ✓ the box turns and its tabs float in a browser; with reduced motion the page is still a readable 3/4 view; no console error on either variant
2. The root route gets a `notFoundComponent` ("404", "Halaman tidak ditemukan", a line of text, "Kembali ke beranda") and an `errorComponent` ("Ups", "Halaman gagal dimuat", "Coba lagi" calling the boundary's `reset`, plus a home link). Both render inside `ClientOnly`, like the 404 shell before them.
   ✓ a thrown render error shows the error page and "Coba lagi" re-renders the page; `/nope` shows "Halaman tidak ditemukan"
3. An unknown Idea slug uses the same page: "404", "Ide tidak ditemukan", "Kembali ke daftar ide". The deploy spec's expected strings stay exact.
   ✓ `/ideas/nope` shows "Ide tidak ditemukan" with the header and illustration; a real Idea still renders normally
