# Usage simulation

## Scope
The Visitor sees what an Idea is for. A "Simulasi pemakaian" button in the viewer toolbar plays a short scripted scene on the assembled model: its lid opens if it has one, Items are put in one by one, rest for a moment, are thrown out, and the lid closes. Each Idea describes its own Usage as data ([ADR-008](../decisions/adr-008-usage.md)). Owner request on LES-292.

## Not
A physics engine or collisions, Items the Visitor picks or drags, a loop or autoplay, sound, simulation state in the URL, a camera move during playback, model files or image textures for Items, Item weights or a load test, playback in the no-WebGL drawing or the prerendered HTML, fold animations (folding flat cardboard), hinged lids (no Idea has one yet; see ADR-008)

## Entities
- **Usage**: how one finished Idea is used. `usage(p, t)` in each Idea file, pure like `parts(p, t)`, returns `{ openings: Opening[]; items: Item[] }` for the resolved Params and thickness, in the assembled model's mm frame (floor at y = 0, the same frame as Part placements).
- **Opening** (a field of Usage, not an entity): Parts that move together to open the Idea. `{ parts: string[]; path: Vec3[] }`: the open motion runs from the closed state (offset `[0, 0, 0]`) through each offset in `path`, in mm in the model frame, one leg per entry; closing runs the same legs backward. Every piece of those Parts moves, split pieces included.
- **Item**: one thing the Idea holds. `{ id: string; shape: 'box' | 'cylinder'; size: Vec3; at: Transform; color: 'brand' | 'leaf' | 'sun' | 'plum' }`. `size` is in mm; a cylinder's `size` is `[diameter, height, diameter]` along its own y axis. `at` is the resting pose: centre position and rotation in the model frame, with the Idea assembled and open.
- Rules, checked by one unit test for every Idea in `catalog`, at the default Params and at each Param's min and max (other Params at default), at thickness 5:
  - every Item rests on the top face of a Part body: its bottom is within 1 mm of that face and its footprint lies inside it;
  - every `parts` id of an Opening exists in `parts(p, t)`;
  - no Item overlaps a Part's body or tab boxes (Opening Parts at the end of their `path`) or another Item, with a 1 mm tolerance;
  - every Item's `at.rot` is made of quarter turns, so its box is axis-aligned at rest;
  - every size is at least 1 mm and every value is finite.

## Tasks
1. **Usage data and pose.** Add `Usage`, `Opening` and `Item` to `src/ideas/types.ts` and a required `usage` to `Idea`. Give each Idea its Usage below: Items at real-life size, shrunk to fit when the Params are small, spread evenly, colours varied.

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

2. **Playback in the viewer.** The viewer toolbar ([viewer-ux](viewer-ux.md) task 2) gets a first button, "Simulasi pemakaian" (`Play`). A press:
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
