# Viewer (basic 3D + tap to inspect)

## Scope
Client-only 3D model of the fitted Idea: rotate, pinch, zoom; tap a Part to isolate it with a dimension callout and a detail panel.

## Not
Explode scrub, step mode, idle autorotate, drag-and-drop, fold animation, OG screenshots, WebGPU, shadows other than baked ContactShadows

## Tasks
1. Add `<Viewer>` lazy-loaded inside `<ClientOnly>` on the Idea page; R3F Canvas with `frameloop="demand"`, `dpr={[1,2]}`, root group scaled 0.001; one mesh per Fit piece from `BoxGeometry(size)` (since P5, merged boxes with tabs and slots: [joints](joints.md) task 5); one shared cardboard material (canvas-generated corrugation, no image file).
   ✓ built HTML has no `<canvas>`; canvas appears after hydration
   ✓ rendered mesh count equals Fit piece count (qty expanded)
2. Add drei `CameraControls`: drag rotate, pinch/wheel zoom, two-finger pan; initial view frames the whole model at a three-quarter angle (bounding-sphere fit, then orbit — `fitToBox` snaps the camera to the nearest axis).
   [human] pinch and rotate work on iOS Safari and Android Chrome
3. Tap/click a mesh → select: camera `fitToBox` that piece, other pieces opacity 0.15, drei `<Html>` callout + `<Line>` dimension lines showing L×W×T mm; tap empty space or Esc → deselect.
   ✓ callout text equals that piece's Fit size
4. Right floating detail panel (desktop) / bottom sheet (< 768 px) for selected piece: label, qty, size, step, splice note, needsLargeSheet badge.
   ✓ panel hidden when nothing selected
5. WebGL unavailable → render the Parts table instead of the Canvas, with a one-line notice.
   ✓ with WebGL disabled, page shows table and no uncaught error
