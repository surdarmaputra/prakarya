# Usage simulation

## Scope
The Visitor sees what an Idea is for. A "Simulasi pemakaian" button in the viewer toolbar plays a short scripted scene on the assembled model: its lid opens if it has one, Items that look like the real things are put in one by one along a path a person would use, rest for a moment, are taken out along the same path in reverse, and the lid closes. Each Idea describes its own Usage as data ([ADR-008](../decisions/adr-008-usage.md)). Owner request on LES-292; made realistic on owner feedback (2026-10-28, tasks 3 and 4). Rule of thumb: realistic.

## Not
A physics engine or collisions, Items the Visitor picks or drags, a loop or autoplay, sound, simulation state in the URL, a camera move during playback, model files or image textures for Items, Item weights or a load test, playback in the no-WebGL drawing or the prerendered HTML, fold animations (folding flat cardboard), hinged lids (no Idea has one yet; see ADR-008)

## Entities
- **Usage**: how one finished Idea is used. `usage(p, t)` in each Idea file, pure like `parts(p, t)`, returns `{ openings: Opening[]; items: Item[] }` for the resolved Params and thickness, in the assembled model's mm frame (floor at y = 0, the same frame as Part placements).
- **Opening** (a field of Usage, not an entity): Parts that move together to open the Idea. `{ parts: string[]; path: Vec3[] }`: the open motion runs from the closed state (offset `[0, 0, 0]`) through each offset in `path`, in mm in the model frame, one leg per entry; closing runs the same legs backward. Every piece of those Parts moves, split pieces included.
- **Item**: one thing the Idea holds. `{ id: string; kind: ItemKind; size: Vec3; at: Transform; color: ItemColor; path: Vec3[] }`.
  - `kind` is what the thing is, and the viewer draws it as that thing (task 4): `'book' | 'mug' | 'folder' | 'snack-bag' | 'cookie' | 'screwdriver' | 'tape-measure' | 'pliers' | 'shirt'`.
  - `size` is the Item's bounding box in mm in its own frame, which each kind defines below. `at` is the resting pose: centre position and rotation in the model frame, with the Idea assembled and open.
  - `color` is the accent colour of the kind (cover, body, handle): `'brand' | 'leaf' | 'sun' | 'plum' | 'ink' | 'kraft'`, the `-500` tokens plus `ink` and `kraft-500` from `src/styles.css`. A cookie ignores it.
  - `path` is how the Item leaves the Idea: offsets in mm in the model frame from its rest position, one leg per entry, like an Opening's. Taking it out runs the legs forward; putting it in runs them backward. A book on a shelf slides out to the front, a folder lifts straight up, and so on: the way a person would do it.

  | kind | `size` (own frame) | how it is placed |
  | --- | --- | --- |
  | book | `[thickness, height, depth]`, spine on the +z face | upright with rot 0; lying flat with rot `[0, 0, π/2]` |
  | mug | `[body ⌀ + handle reach, height, body ⌀]`, handle on +x | upright |
  | folder | `[length, height, thickness]`, tab on top | standing on its long edge |
  | snack-bag | `[width, height, thickness]`, crimped seals at top and bottom | standing |
  | cookie | `[⌀, thickness, ⌀]` | lying flat, stacked |
  | screwdriver | `[⌀, length, ⌀]`, tip at +y | lying, rot `[0, 0, -π/2]` |
  | tape-measure | `[width, thickness, depth]`, tape exit on +z | lying on its side |
  | pliers | `[length, thickness, width]`, jaws at +x | lying flat |
  | shirt | `[width, height, depth]`, collar band on the front of the top face | lying flat, stacked |
- Rules, checked by one unit test for every Idea in `catalog`, at the default Params, at every Param's min and at every Param's max, at thickness 5:
  - every Item rests on the top face of a Part body or of an Item earlier in the list: its bottom is within 1 mm of that face and its footprint lies inside it (books and cookies stack);
  - every `parts` id of an Opening exists in `parts(p, t)`;
  - no Item overlaps a Part's body or tab boxes (Opening Parts at the end of their `path`) or another Item, with a 1 mm tolerance;
  - **clear path:** moving along every leg of its `path`, sampled every 5 mm or less, an Item overlaps no Part body or tab box (Opening Parts at the end of their `path`) and no Item earlier in the list at rest. Items go in in list order and come out in reverse, so the earlier ones are in place;
  - **starts outside:** at the last offset of its `path`, an Item lies wholly outside the model's bounding box (all Part bodies and tabs, Opening Parts at the end of their `path`);
  - every Item's `at.rot` is made of quarter turns, so its box is axis-aligned at rest;
  - every size is an integer of at least 1 mm, a `path` has at least one leg, and every value is finite.

## Tasks
1. **Usage data and pose.** (Built in P8-04. Task 3 replaces the Item table, the put-in and throw-out phases and their checks.) Add `Usage`, `Opening` and `Item` to `src/ideas/types.ts` and a required `usage` to `Idea`. Give each Idea its Usage below: Items at real-life size, shrunk to fit when the Params are small, spread evenly, colours varied.

   | Idea | Opening | Items |
   | --- | --- | --- |
   | meja-buku | none | on the top: 2 books lying flat (box 210 × 30 × 150), 1 mug (cylinder ⌀ 80 × 95) |
   | rak-buku | none | on each of the 3 shelf boards: 3 books standing upright, spine to the front (box 30 × up to 220 × 150), at most 20 mm below the board above |
   | kotak-dokumen | `lid` and `lip`: up 80 mm, back to `d` + 60 mm behind, down until the lips stand on the floor | on the base, inside the walls: 3 folders standing on their long edge (box up to 310 × up to 230 × 15), no higher than the walls |
   | kotak-snack | none | in each of the 3 compartments: 1 snack pack (box 60 × 25 × 40) and 1 cookie lying flat (cylinder ⌀ 50 × 12) |
   | kotak-perkakas | none | on the base, inside the walls: 1 screwdriver lying along the length (cylinder ⌀ 25 × 180, rotated to lie on x), 1 tape measure (box 65 × 35 × 65), 1 pliers (box 160 × 20 × 50) |

   Add a pure `usagePose(usage, ms, reducedMotion)` in `src/viewer/usage.ts` (no React or three imports) that returns, for the time since the press, the offset of each Opening, the pose of each Item (`pos`, `rot`, `scale`, `visible`) and `done`. Timeline, all tweens ease in-out unless said otherwise:
   - **open**: each `path` leg 400 ms, one after another; skipped without an Opening;
   - **put in**: Items in array order, 250 ms apart, 500 ms each (ease-out): each appears 300 mm above its rest pose and drops into it;
   - **hold**: 1200 ms with everything at rest and open;
   - **throw out**: Items in reverse order, 150 ms apart, 600 ms each: each flies on an arc to the side (x away from the model centre, ±450 mm by the end, y up to +250 mm at the peak), turns half a turn around y, and shrinks to scale 0 over its last 30 %, then is hidden;
   - **close**: the `path` legs backward, 400 ms each;
   - **done**: at the end, the pose equals the rest state (closed, no Item visible).
   With `reducedMotion`, nothing tweens: an Opening jumps to its last offset when "open" starts and back when "close" starts; each Item appears at its rest pose at its put-in start and disappears at its throw-out start; the phase times stay the same.
   ✓ unit: the Usage rules above hold for every Idea in `catalog`
   ✓ unit: pose at 0 ms and at the end is the rest state, and `done` is true only at the end
   ✓ unit: during "hold" every Item is at its `at` pose with scale 1 and every Opening at its last `path` offset
   ✓ unit: with `reducedMotion`, every Item pose is either its rest pose or hidden, and every Opening offset is `[0, 0, 0]` or its last `path` offset

2. **Playback in the viewer.** (Built in P8-05. Task 4 replaces how Items are drawn.) The viewer toolbar ([viewer-ux](viewer-ux.md) task 2) gets a first button, "Simulasi pemakaian" (`Play`). A press:
   - sets the explode to 0 %, the Step to "Semua" and clears the selection, then plays `usagePose` from 0 ms with the Usage of the current Fit's resolved Params and thickness;
   - while it plays, the button shows `Square` with the name "Hentikan simulasi"; "Urai" and the Step buttons are disabled; taps on the model select nothing; the camera does not move by itself and the Visitor can still rotate and zoom; autorotate stops and its 5 s countdown starts when playback ends;
   - stops at `done`, on "Hentikan simulasi", or when the Fit changes (Param, thickness or Stock), and every stop returns the model to its rest state at once;
   - draws a frame per animation frame only while playing (`invalidate`; `frameloop="demand"` stays).
   Items render as meshes from one shared unit box geometry and one shared cylinder geometry (24 segments) scaled to `size`, with one shared flat `MeshStandardMaterial` per Item colour (`brand-500`, `leaf-500`, `sun-400`, `plum-500` from `src/styles.css`). Opening Parts move by their offset on top of their assembled placement. Items are not tappable and the baked ContactShadows stay as they are.
   ✓ kotak-dokumen: the lid lifts, moves behind the box and lands; 3 folders drop in, then fly out; the lid returns; the button returns to `Play` after about 5.5 s
   ✓ meja-buku: no lid moves; 2 books and a mug drop onto the top, then fly off
   ✓ during playback "Urai" and the Step buttons are disabled; "Hentikan simulasi" returns the model to rest at once; dragging "Lebar" during playback stops it
   ✓ with reduced motion emulated, states change in steps with no in-between frames
   [human] each Idea's simulation makes clear what it is for and how it opens

3. **Realistic Items and paths.** Replace `shape` with `kind`, add `path`, widen `ItemColor` (Entities), and give each Idea the Usage below. Sizes are real-life sizes, shrunk to fit when the Params are small. Neighbouring books, folders and cookies sit 1 mm apart, or stacked directly on each other: no visible gaps, no overlap.

   | Idea | Opening | Items (list order = order in) | path (out) |
   | --- | --- | --- | --- |
   | meja-buku | none | on the top, left of centre: a stack of 4 books lying flat, spine to the front, largest at the bottom (240 × 170 × 35, 220 × 155 × 28, 200 × 145 × 32, 180 × 130 × 22, length × depth × thickness); right of centre: 1 mug (body ⌀ 80, handle reach 25, height 95, handle to the right) | straight up until the Item's bottom is 250 mm above its rest |
   | rak-buku | none | each of the 3 shelves full of upright books packed 1 mm apart from the left side, spine to the front, 5 mm behind the shelf's front edge. Books cycle through a fixed set of 10 (thickness 22–44, height 195–240, depth 140–170, colours varied), each shelf starting 3 books further along the set, until the next book no longer fits 1 mm from the right side. Height capped 20 mm under the board above, depth capped 10 mm short of the shelf depth | straight out to the front until the book's back face is 20 mm in front of the shelf edge |
   | kotak-dokumen | `lid` and `lip`, as now | up to 5 folders (310 × 230 × 15) standing on their long edge on the base, packed 1 mm apart front to back and centred; as many as fit the inner depth | straight up until the folder's bottom is 40 mm above the walls |
   | kotak-snack | none | in each of the 3 compartments: 1 snack bag standing at the back (70 × 100 × 30), and a stack of 3 cookies in front of it (⌀ 50 × 12) | straight up until the Item's bottom is 40 mm above the walls |
   | kotak-perkakas | none | the handle spans the box above the base, so every Item lies wholly on one side of it, 1 mm clear: in front of it a tape measure (65 × 35 × 65) and pliers (160 × 20 × 50, along the length) side by side; behind it a screwdriver (⌀ 25 × 180, along the length) | straight up until the Item's bottom is 40 mm above the handle |

   `usagePose` in `src/viewer/usage.ts` keeps its signature, `ItemPose`, `UsagePose`, the open, hold and close phases and reduced motion, and changes the Item phases:
   - **put in**: Items in list order, one every `gap` ms, where `gap` = 250, or `1300 / (count − 1)` when that is smaller, so the last Item starts at most 1300 ms after the first. Each Item takes 700 ms (ease in-out over the path's whole length) to travel from its last `path` offset back through each offset to its rest pose. Its scale grows linearly from 0 to 1 over the first 150 ms.
   - **take out**: after the hold, Items in reverse order with the same `gap`, each the exact reverse of its put-in: `x` ms into its take-out, an Item has the pose it had `700 − x` ms into its put-in. At the end it is hidden.
   - No Item turns while it moves; its `rot` stays `at.rot`.
   - Duration = open + put in + hold + take out + close, where put in = take out = `(count − 1) · gap + 700`, or 0 without Items.
   ✓ unit: the Usage rules above hold for every Idea in `catalog`, including the clear-path and starts-outside rules
   ✓ unit: at the default Params, rak-buku holds at least 12 books on each shelf, with neighbours on a shelf exactly 1 mm apart; meja-buku's 4 books stack with no gap
   ✓ unit: for every Idea at the default Params, every Item's take-out pose `x` ms in equals its put-in pose `700 − x` ms in
   ✓ unit: the rest-state, hold and reduced-motion checks of task 1 still pass; a fixture Usage with a 3-leg Opening and 4 Items lasts 1200 + 1450 + 1200 + 1450 + 1200 = 6500 ms, and one with 20 Items has a put-in of 2000 ms

4. **Items that look like the real things.** Each `kind` is drawn as a small model built in code from primitive meshes (box, cylinder, sphere, torus), with no model files or textures (ADR-008). A pure `itemPieces(kind, size)` in `src/viewer/itemShapes.ts` (no React or three) returns the pieces in the Item's own frame: `{ geometry: 'box' | 'cylinder' | 'sphere' | 'torus'; size: Vec3; pos: Vec3; rot: Vec3; material: 'accent' | 'paper' | 'metal' | 'ink' | 'coffee' | 'cookie' | 'chocolate' }[]`. All proportions follow `size`, so a shrunk Item stays recognisable.
   - book: two accent covers and an accent spine around a paper page block, set back 3 mm from the top, bottom and fore-edge; a paper label across the spine at two-thirds height.
   - mug: an accent body cylinder, a coffee disc just under the rim, and an accent torus handle on +x.
   - folder: two accent covers with paper sheets showing between them at the top, and an accent tab rising from one cover.
   - snack-bag: a chip bag. The accent body is a tube along its width with an elliptic cross-section: it bulges front and back and thins to an edge at the top and bottom, where flat accent crimped seals overlap it. A flat paper label sits on the front. (A stretched sphere read as an egg on the dev server.)
   - cookie: a cookie-coloured cylinder with 5 chocolate chips set into its top.
   - screwdriver: an accent handle over the lower 40 %, a metal ferrule, a thin metal shaft, and a flat metal tip at +y.
   - tape-measure: an accent body with a rounded front and a square back, a paper label disc on top, and a metal tape end with an ink hook at the front.
   - pliers: two accent handles splayed slightly apart, metal jaws meeting at +x, and a metal pivot.
   - shirt: a folded shirt. The accent body is a flat slab; a paper collar band sits on the top face at the front and an ink placket runs down the front.
   The viewer draws each Item as a group posed by `ItemPose` (position, rotation, uniform scale) holding one mesh per piece. Pieces share one unit geometry per `geometry` (cylinder 24 segments) and one material per `material` key. `accent` is the Item's `color`. The fixed colours are paper `#fbf7f1`, ink `#2a211b`, coffee `#3b2416`, cookie `#c98d4e`, chocolate `#4a2c1a`, and metal `#a9b0b6` (metalness 0.7, roughness 0.35).
   ✓ unit: for every `kind` at its table size and at a quarter of it, every piece lies inside `size` (1 mm tolerance), and at least one piece is not `accent`
   ✓ rak-buku plays: books slide in from the front shelf by shelf, read as books (spines with labels, pages on top), and slide back out the same way
   ✓ meja-buku: the books stack from the bottom up and the mug, with its handle and coffee, lands beside them
   [human] every Item reads as the real thing, and the scene looks like a person using the Idea
