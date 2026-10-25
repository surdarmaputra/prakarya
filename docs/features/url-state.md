# URL state, Param sliders and share

## Scope
Param values, thickness `t` and the selected Part live in the Idea route's search params (ADR-004). Param sliders edit the Params, and a copy-link button shares the current URL, so a shared link reproduces the same model on the recipient's own Stock.

## Not
Stock in the URL, explode or step state in the URL, a thickness control on the Idea page (the Stock form owns thickness), Web Share API sheet, short links, per-share OG images, history entries per change

## Tasks
1. Parse the `/ideas/$slug` search params with zod into Param values (one integer per Idea Param key, within its min–max) and `t` (integer 2–15). A missing, non-integer or out-of-range value falls back to the default (Param default; Stock thickness for `t`), never an error; unknown keys are ignored. The Idea page computes `fit(idea, params, stock with t)` from them. The search params are applied after hydration, as Stock is, so the first client render matches the prerendered HTML.
   ✓ unit: `?w=700` → w 700; `?w=abc`, `?w=5000`, `?w=650.5` → w default; `?t=1` → Stock thickness
   ✓ `/ideas/meja-buku?w=700` shows top width 700 in the Parts table after hydration, with no hydration warning in the console
   ✓ built HTML without JS still shows the default-size table; canonical and og:url have no query
2. While a valid `t` overrides the Stock thickness, show "Ketebalan dari tautan: {t} mm" with a button "Pakai kardusku" that removes `t` from the URL.
   ✓ `?t=3` → back piece thickness 3 whatever the Stock thickness; the button removes `t` and the table follows the Stock thickness
3. Move the selection from the in-memory store to the `part` search param: selecting writes it, deselecting removes it, both with `replace` (no history entry per tap). The value is the selected mesh key, readable without percent-escapes. A `part` that matches no mesh (unknown, or a piece a new Fit no longer has) is removed.
   ✓ tap a piece → URL has `part`; reload → the same piece is focused with its callout and detail panel
   ✓ `?part=nope` → nothing selected, `part` removed, no error
   ✓ select the top, shrink the Stock until the top splits → `part` removed, nothing stays faded
4. Add a "Ukuran" section with one Radix Slider per Idea Param: label, value in mm, min–max, step 10. The model and Parts table follow the thumb live; the URL is written on release (`replace`). When Fit resolved a Param below the requested value, show "Disesuaikan ke {v} mm agar muat di kardusmu" under that slider.
   ✓ drag Lebar to 800 → URL has `w=800`, top width 800 with default Stock
   ✓ maxSheet [500, 400] and `w=800` → the Lebar slider shows the note with the resolved width
   [human] sliders usable with a thumb at 375 px
5. Add a "Bagikan" button that opens a share dialog (Radix Dialog from 768 px, vaul bottom sheet below): title "Bagikan tautan", a read-only input holding `location.href` as read when the dialog opens, and a "Salin tautan" button that copies that URL through the Clipboard API and shows "Tautan disalin" for 2 s. When the Clipboard API is missing or rejects, focus and select the input and show "Salin manual dari kolom di atas". The dialog closes with its × button, Esc or a tap outside.
   ✓ after moving a slider and selecting a piece, the dialog's input holds a URL that opens the same Params and selected piece in a fresh tab, and "Salin tautan" copies exactly that URL
   ✓ clipboard rejected → the input is selected, the manual-copy hint shows, no uncaught error
