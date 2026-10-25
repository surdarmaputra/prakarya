# Explode scrub and step mode

## Scope
The Visitor scrubs the 3D model apart into its Parts and walks through the Idea's Steps in order. Both controls sit under the viewer and exist only with WebGL.

## Not
Fold or playback animation, drag-and-drop Parts, idle autorotate (P3), explode or step state in the URL, camera moves while scrubbing, physics

## Tasks
1. Add an "Urai" Radix Slider (0–100 %) under the viewer. Each mesh's position and rotation interpolate linearly between its placement's assembled and exploded transforms; a split piece keeps its offset, rotated with the placement as in the assembled layout. A change renders one frame (`invalidate`, `frameloop="demand"` stays); the camera does not move. Selection keeps working while exploded, and the callout follows its piece.
   ✓ unit: explode 0 → assembled layout (today's `toMeshes`); 1 → exploded pos plus offset; 0.5 → midpoint
   ✓ mesh count is unchanged at every explode value
   [human] scrubbing is smooth on a mid-range phone
2. Add step mode under the viewer: "Semua" (default) or Step 1…n with previous / next buttons and the Step's title and text. At Step n, pieces of earlier Steps are faded (opacity 0.4), pieces of Step n are shown at full opacity, and pieces of later Steps are hidden. While a piece is selected, the selection fade (0.15) applies instead. Moving to a Step that hides the selected piece clears the selection.
   ✓ unit: a pure step-visibility function maps (piece Step, current Step) to faded / current / hidden, and every piece to current for "Semua"
   ✓ meja-buku Step 1 → only the two sides render; Step 3 → all pieces render, the top at full opacity, sides and back faded
   ✓ the shown Step text equals the Idea's Step text
   [human] previous / next reachable with a thumb at 375 px
