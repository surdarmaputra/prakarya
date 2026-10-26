# Idle autorotate and no-WebGL drawing

## Scope
An untouched model turns slowly to show its shape, and a browser without WebGL sees a drawing of the fitted model instead of a second copy of the Parts table.

## Not
Autorotate while a piece is selected, autorotate in the URL or as a setting, camera tilt or zoom changes, animated explode, interactive or rotatable drawings, a WebGL software fallback

## Tasks
1. The first turn starts 2 s after the model's first frame is drawn ([polish-2](polish-2.md) task 3). After that, once 5 s pass with no pointer, wheel or keyboard input on the canvas and no change of explode, Step or selection, orbit the camera around the vertical axis at 6° per second until the next input; the idle timer restarts after each input. It never runs while a piece is selected, while the tab is hidden, or when the Visitor prefers reduced motion. Frames are drawn only while it turns (`frameloop="demand"` stays, with `invalidate` per frame).
   ✓ unit: a pure function decides whether to rotate from the time since the first frame, the time since the last input, selection, tab visibility and reduced motion
   ✓ leave the page untouched → the model turns 2 s after it appears; touch the canvas → it stops at once and resumes 5 s after the last input
   ✓ with reduced motion emulated, it never turns
   [human] the turn looks smooth on a phone and drains no battery while stopped
2. Replace the Parts table inside the no-WebGL fallback with the drawing from `src/viewer/drawing.ts` (crawl task 1) of the current Fit, sized to the viewer area, keeping the one-line notice. The page's own "Daftar bagian" table stays the only Parts table.
   ✓ with WebGL disabled: the notice and an SVG drawing show, the page has exactly one Parts table, no uncaught error
   ✓ with WebGL disabled and `w=800`, the drawing is wider than at the default
