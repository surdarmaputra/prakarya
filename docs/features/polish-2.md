# Polish 2: appealing, animated UI

## Scope
Prakarya looks lively and is fun to touch, and stays classy, simple and fast. One design style, "Warm craft", replaces the grey neutrals: a warm paper ground, kraft browns and four accents. Controls move a little when touched, buttons carry icons, the 3D model has a loading screen with a real percentage, autorotate starts 2 s after the model appears, a floor grid fills the empty scene, and dialogs and sheets are easy to notice.

## Not
Dark mode, web fonts or new typefaces, a theme switch, new copy beyond the loading label, new controls or routes, animated explode or camera moves, page transitions, skeleton screens outside the viewer, a draggable sheet, realtime shadows or a lit floor, an icon font or SVG sprite, any change to Fit, URL state or the prerendered meta

## Style: Warm craft
The tokens and shared classes live in `src/styles.css` (merged with this spec). Components use them and never raw `neutral-*`, `emerald-*` or `amber-*` colours. `red-*` stays for errors and "Terlalu besar".

| Token | Role |
| --- | --- |
| `paper` | page background (`body`, desktop sidebar) |
| `card` | panels, sheets, dialogs, cards, the phone content sheet |
| `ink` / `ink-soft` | headings and body text / secondary text, labels, min–max captions |
| `line` | borders, dividers, table rules |
| `kraft-50…700` | subtle fills (Step card, notices), canvas ground, grab bars |
| `brand-500…700` | primary action (`btn-primary` uses 600, hover 700), slider range and thumb, focus ring, logo mark |
| `leaf-100/500/700` | "Pas", "Tautan disalin", the Step card accent |
| `sun-100/400/800` | "Pas dengan sambungan", "perlu kardus besar" |
| `plum-100/500/700` | the selected piece: dimension lines, callout ring, the detail panel's accent and grab bar |

Old → new class mapping: `text-neutral-900` → `text-ink`; `text-neutral-500…700` → `text-ink-soft`; `border-neutral-200/300` → `border-line`; `bg-white` (panels) → `bg-card`; `bg-neutral-100` (fills) → `bg-kraft-50`; `bg-emerald-100 text-emerald-900` → `bg-leaf-100 text-leaf-700`; `bg-amber-100 text-amber-900` → `bg-sun-100 text-sun-800`.

Shared classes: `btn` plus `btn-primary` (one per surface: "Simpan", "Salin tautan") or `btn-secondary` (every other button); `btn-icon` for an icon-only 44 px button; `slider-track`, `slider-range`, `slider-thumb` for every Radix slider; `overlay` for a modal backdrop; `sheet` and `grab-bar` for every vaul sheet; `canvas-ground` for the viewer area.

**Motion.** Only `transform`-family properties (`translate`, `scale`) and `opacity` animate, for 120–240 ms with `ease-soft`; colours may change with the hover. Nothing animates size, position offsets or shadows. Enter and exit use the theme animations: `animate-pop-in` / `animate-pop-out` (desktop dialog and popover), `animate-fade-in` / `animate-fade-out` (backdrops), `animate-slide-in-right` (desktop detail panel), `animate-float` (loading icon). vaul sheets keep vaul's own slide. One `prefers-reduced-motion` rule in `styles.css` turns every animation and transition off; components add no motion of their own outside these classes.

**Icons.** `lucide-react` (new dependency, added with this spec), named imports only so the build tree-shakes them, 16–18 px, `aria-hidden` (lucide's default); the button's text or `aria-label` stays its accessible name. Map:

| Where | Icon |
| --- | --- |
| Header logo "Prakarya" | `PackageOpen` in `brand-600`, before the text |
| "Kardus saya" | `Package` |
| Load rating line | `Weight` |
| "Ukuran" / "Daftar bagian" headings | `Ruler` / `Scissors` |
| "Bagikan" | `Share2` |
| "Salin tautan" | `Copy`, swapped for `Check` while "Tautan disalin" shows |
| "Simpan" | `Check` |
| "Pakai kardusku" | `RotateCcw` |
| Close buttons (×) | `X` |
| Step previous / next (‹ ›) | `ChevronLeft` / `ChevronRight` |
| "Urai" label | `Move3d` |
| FitStatus badges | `CircleCheck` (Pas), `Puzzle` (Pas dengan sambungan), `CircleAlert` (Terlalu besar) |
| Home Idea card | `ArrowRight`, nudged right on hover |
| Loading screen | `Box` with `animate-float` |

**Performance.** `frameloop="demand"`, `dpr={[1,2]}` and baked ContactShadows stay. No `backdrop-blur` on full-screen layers. The icons and styles add no new request to the Idea page.

## Tasks
1. **Page style.** Apply Warm craft to the header, the home page and the Idea page sidebar and phone sheet: tokens per the mapping, the icons in the map for the header, load rating, headings, FitStatus badges and "Pakai kardusku", `btn-*` for every button, `slider-*` for the Param sliders. Home Idea cards become `bg-card` with `shadow-card` and lift 2 px on hover (`translate`). Text, order and the prerendered content stay the same.
   ✓ built HTML still has "Beban maksimal: 5 kg", "600 × 300 × 10" and the h1, pitch, "Ukuran", "Daftar bagian" order
   ✓ no `neutral-`, `emerald-` or `amber-` class remains in the touched files
   ✓ at 375 px and 1280 px every button shows its icon and a press scales it down
2. **Dialogs and sheets.** The share dialog, the Stock popover and their phone sheets, and the Part detail panel and sheet:
   - Desktop share dialog: `overlay` backdrop, `card` with `shadow-pop`, `animate-pop-in` / `animate-pop-out`; Stock popover: `shadow-pop` and the same pop from `var(--radix-popover-content-transform-origin)`.
   - Phone share and Stock sheets: `overlay` backdrop plus `sheet` and `grab-bar`, so the sheet stands out from the white content sheet behind it.
   - Phone Part detail sheet: stays non-modal with no backdrop ([shell](shell.md) task 3), and becomes a `sheet` with `shadow-sheet`, a `plum-500` grab bar and a `plum-100` piece-name chip, so it reads as a layer above the content sheet.
   - Desktop detail panel: sits 16 px inside the canvas's top-right corner (the canvas has a 16 px margin, so `right-8 top-8` of the viewer column), `shadow-pop`, a 3 px `plum-500` top border and `animate-slide-in-right` when a piece is first selected. It no longer overhangs the canvas edge.
   - Icons per the map for the close buttons, "Bagikan" (`Share2`), "Kardus saya", "Salin tautan" and "Simpan"; `btn-primary` for "Salin tautan" and "Simpan".
   ✓ at 1280 px with `?part=top.0`: the panel's top and right edges are 16 px inside the canvas
   ✓ at 375 px: "Bagikan" opens a sheet over a dimmed page; with `?part=top.0` the detail sheet casts a visible shadow on the content sheet and the page under it stays scrollable and tappable
   ✓ opening and closing the share dialog at 1280 px fades the backdrop and pops the card; with reduced motion emulated, both appear at once
3. **Loading screen and autorotate start.** While the 3D model loads, the viewer area shows a loading screen instead of a blank box: the `Box` icon, "Memuat model 3D", a progress bar and a percentage. The percentage follows real stages, never a timer, and never goes back: page shown 0 %, app hydrated 10 %, 3D code downloaded (the lazy `Viewer` chunk resolved) 70 %, WebGL context created (Canvas `onCreated`) 85 %, first frame of the model drawn 100 %. At 100 % the screen fades out (`opacity`, 300 ms) and is removed. The screen has the canvas's frame and `canvas-ground`, so nothing jumps when the canvas takes over; the prerendered HTML carries it at 0 %. The bar fills with `scale-x` from the left, not width. The no-WebGL drawing shows no loading screen.
   Autorotate ([viewer-polish](viewer-polish.md) task 1, amended): the first turn starts 2 s after the model's first frame; after any input it resumes after 5 s without input, as before. The canvas also drops its `#f5f5f5` scene background, so `canvas-ground` shows through it.
   ✓ unit: a pure stage → percent function never returns less than the stage before it, and reaches 100 only at the first frame
   ✓ unit: autorotate waits for the first frame, turns from 2 s after it, waits 5 s after an input, and never turns while selected, hidden or with reduced motion
   ✓ with network throttled to Fast 3G, reloading shows the screen at 0 %, then 10 %, 70 %, 85 %, then the model; the bar has `role="progressbar"` and matching `aria-valuenow`
   ✓ untouched, the model starts to turn 2 s after it appears; a touch stops it and it resumes 5 s after the last input
   [human] the loading screen feels like a game's asset loader, not a frozen page
4. **Viewer controls.** Warm craft for the controls under the canvas and the selection callout: the "Urai" slider with `slider-*` and the `Move3d` icon; the Step buttons as `btn btn-secondary btn-icon` with `ChevronLeft` / `ChevronRight`; the Step card as `bg-kraft-50` with a `leaf-500` left border, fading in (`animate-fade-in`) when the Step changes; the callout label with a `plum-500` ring and `ink` text, and the dimension lines in `plum-500`.
   ✓ at Step 2 the card shows the Step text with the leaf border; moving to Step 3 fades the new text in
   ✓ selecting a piece draws plum dimension lines and a plum-ringed size label
5. **Floor grid.** A subtle cutting-mat grid under the model: drei `Grid` at the floor (y = 0, below the ContactShadows), 50 mm cells and 250 mm sections in kraft greys (cells `#e7dccd`, sections `#d6c6b1`), infinite with a fade so it melts into `canvas-ground` around 2.5 m. It does not catch taps (an empty-canvas tap still clears the selection) and is drawn only with the scene's frames (`frameloop="demand"` stays).
   ✓ the grid shows under the model at rest and while exploded; tapping the grid deselects the piece
   ✓ the model and the grid stay framed when the camera fits the model or a piece
   [human] the grid is light enough that the model stays the focus
