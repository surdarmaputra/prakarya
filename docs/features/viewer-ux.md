# Viewer UX: phone layout, viewer toolbar, Idea dock

## Scope
The Idea page scrolls like a plain page on a phone, the 3D controls float inside the viewer as icon buttons with tooltips, and a dock at the bottom of every Idea page goes Home or to any other Idea in one tap. Owner request on LES-292. This amends [shell](shell.md) task 2 (the pinned canvas and the sheet-styled panel go) and task 1 ("Urai" leaves the area under the canvas).

## Not
A draggable sheet, a dock on the home page, dock auto-hide, neighbour magnification (only the hovered tile grows), icons as image files, a fullscreen button, keyboard shortcuts, explode or Step state in the URL, an animated explode, new routes, any change to Fit, URL state or the prerendered meta

## Tasks
1. **Phone layout in page flow.** Below 768 px the Idea page is one plain scrolling document:
   - The canvas frame is a normal block under the header: full width, `45svh` tall, no longer `fixed` (`CANVAS_FRAME` in `src/viewer/ViewerLoading.tsx`). The loading screen, the canvas and the no-WebGL drawing keep sharing that frame. The two phone spacers that reserved the pinned canvas go.
   - Everything under the canvas (Step controls, then the sidebar content: name, pitch, load rating, "Ukuran", "Daftar bagian", the Steps) is a plain block on the `paper` ground: no rounded top, no top shadow, no grab bar, no layer over the canvas.
   - The header is in normal flow on every page; the Idea page's sticky-header rule goes.
   - Pull-to-refresh and scroll chaining are off on the Idea page: `html` gets `overscroll-behavior-y: none` while an Idea page is shown, keyed on an `idea-page` class on its `main` (it replaces the `pinned-canvas` marker). Other pages keep the browser default.
   - Dialogs stay as they are: the share and Stock sheets, and the non-modal Part detail sheet (shell task 3).
   - The Idea page `main` reserves a bottom band for the dock (task 3) through a CSS variable that defaults to nothing: below 768 px bottom padding `var(--dock-band, 0px)`; from 768 px the shell's height is the viewport minus the header minus `var(--dock-band, 0px)`. Until the dock sets the variable, nothing else changes from 768 px.
   ✓ at 375 × 667: the canvas scrolls away with the page; no element above the content is `position: fixed`; no grab bar shows under the canvas
   ✓ at 375 × 667: a drag on the canvas rotates the model and does not scroll the page; a drag on the content scrolls it; computed `overscroll-behavior-y` of `html` is `none` on an Idea page and `auto` on `/`
   ✓ at 1280 × 800 the shell looks as before (shell task 1)
   ✓ the built HTML keeps its content and order (`tests/dist` pass unchanged)
   [human] on a phone the Idea page scrolls smoothly and a scroll never reloads it

2. **Floating viewer toolbar.** The 3D controls float inside the canvas frame as one toolbar:
   - `role="toolbar"`, `aria-label="Kontrol 3D"`, centred 12 px above the frame's bottom edge on every width: a `card` panel shaped like the dock (task 3): `rounded-2xl`, a `line` border, `shadow-pop` and 6 px padding; the buttons have the tiles' `rounded-xl` corners. Buttons are `btn btn-secondary btn-icon` (44 px) in this order: "Urai" (`Move3d`), a 1 px `line` divider, "Perbesar" (`ZoomIn`), "Perkecil" (`ZoomOut`), "Atur ulang tampilan" (`LocateFixed`). [usage](usage.md) task 2 adds its button first.
   - Each button's `aria-label` is its name, and a tooltip shows the same text: one shared `Tooltip` component (`src/components/ui/Tooltip.tsx`) on `@radix-ui/react-tooltip` (new dependency): 300 ms delay, above the trigger, a `card` bubble with `line` border and `shadow-pop`, `animate-pop-in`. Touch shows no tooltip; the `aria-label` stays the name.
   - "Urai" opens a Radix Popover above the toolbar holding the existing scrub (`slider-*`, 0–100 %, the percentage at its right, 224 px wide). It closes on an outside tap or Esc and keeps its value. The button has `aria-expanded` and shows a 6 px `brand-500` dot at its top-right while the explode is above 0 %. Explode behaviour is unchanged ([explore](explore.md) task 1). The scrub no longer sits under the canvas; the Step controls stay there.
   - "Perbesar" / "Perkecil" move the camera 20 % closer to / farther from its target with a smooth transition (distance × 0.8 / ÷ 0.8). Camera distance stays within 0.15–6 m, and pinch and wheel obey the same limits.
   - "Atur ulang tampilan" clears the selection, which frames the whole model as today; with nothing selected it frames the whole model in the three-quarter view with a transition.
   - A press on the toolbar or its popover counts as input for autorotate ([viewer-polish](viewer-polish.md) task 1): autorotate stops and resumes 5 s after the last input.
   ✓ at 375 × 667 and 1280 × 800: the toolbar sits centred at the canvas bottom with all four buttons fully inside the canvas; no "Urai" slider under the canvas
   ✓ at 1280: hovering each button shows its tooltip text
   ✓ "Urai" opens the scrub; dragging it explodes the model; Esc closes it and the dot stays while the explode is above 0 %
   ✓ "Perbesar" three times then "Atur ulang tampilan" returns to the first view; with a piece selected, "Atur ulang tampilan" deselects it
   [human] the toolbar is easy to hit with a thumb and never hides the model

3. **Idea dock.** Every Idea page has a dock that goes Home or to another Idea:
   - `<nav aria-label="Ide">` fixed and centred 12 px above the viewport bottom, above the page and under open dialogs and sheets: a `card` pill with a `line` border, `shadow-pop` and 6 px padding. Tiles are 44 px `rounded-xl` links with a 22 px icon on `kraft-50`, 4 px apart: "Beranda" (`House`, to `/`), a 1 px `line` divider, then one tile per published Idea (`ideas` from `src/ideas`) in catalog order. Each tile's `aria-label` is the Idea name ("Beranda" for Home) and the shared `Tooltip` (task 2) shows the same text.
   - The current Idea's tile has `aria-current="page"`, a `brand-600` icon and a 4 px `brand-500` dot under it, like a running app in the macOS Dock.
   - With a hover-capable pointer (`@media (hover: hover)`), the hovered tile scales to 1.25 from its bottom edge (`transform` only, 160 ms `ease-soft`) and lifts: its background turns `card` and a `shadow-pop` drop shadow fades in (opacity only); a press scales it to 0.95. Reduced motion turns this off through the global rule.
   - Icons live in `src/components/dock/ideaIcons.ts`, a map from slug to `lucide-react` icon: `meja-buku` `BookOpen`, `rak-buku` `Library`, `kotak-dokumen` `FileBox`, `kotak-snack` `Cookie`, `kotak-perkakas` `Toolbox`. A new Idea adds its line there.
   - The dock is in the prerendered HTML (plain links). The links carry no search params, so the next Idea opens at its defaults, and the viewer resets (explode 0 %, "Semua", no selection, first-frame camera).
   - The dock never covers content: it sets `--dock-band` to `5rem` on the Idea page, which `main` reserves (task 1), so below 768 px the page ends above the dock and from 768 px the shell stops above it and the page still does not scroll. At 375 px it fits Home plus 6 Ideas; a scrolling dock would clip the hover growth, so more Ideas need a new layout decision.
   ✓ unit: every Idea in `catalog` has an icon
   ✓ built `ideas/meja-buku/index.html` has the `Ide` nav with a link to `/` and to every published Idea, the meja-buku link with `aria-current="page"`
   ✓ at 375 × 667: the last Step scrolls fully clear above the dock; tapping the Kotak Snack tile opens Kotak Snack at its defaults and its tile shows the dot
   ✓ at 1280 × 800: no page scrollbar; the dock sits in its band under both columns; hovering a tile grows it and shows its name
   [human] the dock feels like the macOS Dock
