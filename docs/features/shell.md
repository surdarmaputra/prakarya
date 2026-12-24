# Responsive shell

> Amended by [viewer-ux](viewer-ux.md): task 2 here no longer applies (below 768 px the canvas is in page flow and the content is a plain block, viewer-ux task 1), and "Urai" in task 1 moved into the viewer toolbar (viewer-ux task 2).

## Scope
The Idea page becomes a two-pane shell: from 768 px a left sidebar holds the Idea's text and controls next to a viewer that fills the rest of the screen; below 768 px the viewer stays pinned at the top while the same content scrolls up under it as a bottom sheet. A selected piece's detail sheet on a phone no longer blocks the page, so a link with `part` can be copied.

## Not
A draggable sheet with snap points, collapsing the sidebar, a new route or page, changes to the home page, new controls or copy, dark mode

## Tasks
1. From 768 px, lay out the Idea page in two columns under the header. The left sidebar is 360 px wide and scrolls on its own: name, pitch, load rating, "Ukuran" with "Bagikan", then "Daftar bagian". The right column fills the rest of the width and the viewport height below the header: the canvas grows to fill it, with "Urai" and the step controls under the canvas. The detail panel stays at the top right of the canvas. The page itself does not scroll.
   ✓ at 1280 × 800: sidebar on the left, canvas fills the right column with no page scrollbar; scrolling the sidebar to "Daftar bagian" keeps the canvas in place
   ✓ dragging "Lebar" updates the model while both stay on screen
   ✓ built HTML keeps the order h1, pitch, load rating, "Ukuran", "Daftar bagian" with the default-size table
2. Below 768 px, pin the canvas to the top of the viewport under the header at 45 % of the small viewport height (`45svh`). On the Idea page the header is sticky, so nothing scrolls through the band above the canvas; other pages keep it in normal flow. Everything else follows in normal document flow inside a sheet-styled panel: rounded top corners, a short grab bar, a top shadow, white background. The order inside it is "Urai", step controls, then the sidebar content from task 1. The panel is not draggable and not a dialog.
   ✓ at 375 × 667: dragging "Lebar" in the sheet keeps the model visible above it
   ✓ the Step text scrolls with the sheet, under the pinned canvas
   ✓ built HTML has the same content and order as at desktop width
3. Make the phone detail sheet (`vaul`) non-modal: no overlay and no focus trap, so the page under it stays scrollable and tappable. It closes with its × button, Esc or a tap on empty canvas, as today. The desktop panel does not change. Known limit: `vaul` 1.1.2 does not pass `modal` to its Radix dialog, so while the sheet is open the page behind it is still `aria-hidden` and Tab stays inside the sheet; pointer, touch and scroll are unaffected.
   ✓ at 375 px with a piece selected, "Bagikan" is reachable and its dialog shows a URL that has `part`
   ✓ tapping another piece while the sheet is open switches the sheet to that piece

## Startup loading placeholder
Before any client JS runs, `RootDocument` paints `.app-loading`: a full-screen paper ground with a pure CSS gear, hand and wrench (`Cog`, `Wrench`, `Hand` icons from `lucide-react`) showing the hand working the wrench on the turning gear, and the text "Menyiapkan proyek…" / "Preparing projects…" as a `role="status"` message. The loader is server-rendered markup with no image or script; `html:has(main) .app-loading` hides it as soon as the route renders `<main>`, so prerendered pages never flash it. Under `prefers-reduced-motion: reduce` the gear, wrench and hand stop in the assembled pose, with the wrench on the gear and the hand on the wrench.
