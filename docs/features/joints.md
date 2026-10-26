# Part joints

## Scope
Every Idea shows how its Parts are fixed together, not only where they sit. A Joint is cardboard-only locking where it can be (tab and slot, interlocking slots), with glue or a tie only where a lock cannot hold. Tabs and slots are real geometry ([ADR-007](../decisions/adr-007-part-joints.md)): they change the cut size, they show in the 3D model, and the cut list says where to cut them. Each Step explains the Joints made in it, and every term the guide uses comes with a picture. `meja-buku` gets its Joints first; every later Idea ships with its Joints.

## Not
Fold animations, an animated assembly, a printable cut template or a flat cut diagram, a cut tolerance per Stock, glue drying times, a sheet layout or sheet count, Joints in the OG image or the no-WebGL drawing (both stay the assembled outline, where every tab sits hidden in its slot), validation of `slot-lock` and `tie` geometry before the first Idea that uses them, a new route, a new dependency

## Terms
- **Joint**: how two Parts are fixed together. Method `tab-slot` (a tab on Part `a` goes through a slot in Part `b`), `slot-lock` (both Parts have a slot open at one edge and slide into each other), `glue` or `tie` (string through matching holes). UI word: **sambungan**.
- **Splice**: the 50 mm overlap that joins two pieces of a split Part (this was `Joint` before P5). UI words: **sambungan tumpang**.
- **Feature**: a tab or a slot on a Part, as one box in Part-local mm. A slot that touches the edge of its Part is a notch (**takik**).
- **Cut size**: the bounding box of a Part's body and its tabs, i.e. what the Visitor cuts out. `size` stays the body: the box that sits in the layout.
- **Layers**: how many sheets of Stock are glued face to face to make a piece, `round(thickness / t)`. A Part `2t` thick is two layers.

## Pictures
Every term a Visitor meets has one generic picture: a static SVG in `public/joints/`, served as `/joints/<name>.svg` and shown with `<img>` (prerendered, no JS, not a Part texture). The files are part of this spec; builders use them as they are. Caption = the UI term, then its definition (`JOINT_TERMS` in `src/ideas/joints.ts`, task 4).

| Picture | Term (UI) | Definition (UI copy) |
| --- | --- | --- |
| ![Lidah dan celah](../../public/joints/tab-slot.svg) | Lidah dan celah (`tab-slot`) | Lidah di tepi satu bagian masuk ke celah di bagian lain dan menahannya tanpa lem. |
| ![Celah silang](../../public/joints/slot-lock.svg) | Celah silang (`slot-lock`) | Kedua bagian diberi takik sampai tengah, lalu disisipkan bersilang hingga terkunci. |
| ![Lem](../../public/joints/glue.svg) | Lem (`glue`) | Permukaan yang bertemu direkatkan dengan lem. Dipakai bila kunci kardus tidak cukup. |
| ![Ikat](../../public/joints/tie.svg) | Ikat (`tie`) | Tali dimasukkan ke lubang di kedua bagian lalu diikat. |
| ![Lapis](../../public/joints/layers.svg) | Lapis (`layers`) | Beberapa lembar kardus direkatkan rata dengan lem agar bagian lebih tebal dan kuat. |
| ![Sambungan tumpang](../../public/joints/splice.svg) | Sambungan tumpang (`splice`) | Bagian yang lebih besar dari kardusmu dipotong, lalu ujung potongannya ditumpuk `<n>` mm dan direkatkan. (`<n>` = `SPLICE_OVERLAP_MM`) |

## Geometry rules
These rules hold for every Idea. `src/ideas/joints.test.ts` (task 2) checks them.
- Part-local axes are the world axes at the Part's assembled transform. Edge words come from them: x− **kiri**, x+ **kanan**, y− **bawah**, y+ **atas**, z− **belakang**, z+ **depan**.
- A Part's thickness axis is the axis of its smallest `size` (the first such axis on a tie). The other two are its in-plane axes.
- A tab spans the body exactly on the thickness axis, lies outside the body against one face on one in-plane axis, and lies within the body on the other in-plane axis.
- A slot spans the body exactly on the thickness axis and lies within the body on both in-plane axes. It may touch an edge (a notch).
- Every feature names its Joint. Tabs sit on the Joint's Part `a`, slots on its Part `b`.
- `tab-slot`: in assembled world space, each tab of every placement of `a` lies inside a slot of some placement of `b`, and each slot of `b` holds a tab.
- A slot that does not touch an edge keeps at least 10 mm of cardboard to every edge, so it does not tear out.
- A Joint's Step is the later Step of its two Parts: the Joint is made when its second Part goes on.
- All copies of a Part (`qty` > 1) are cut the same, so they share one feature list.

## meja-buku
Params, Part ids, labels, Steps and thickness layering stay as they are; the sides move in under an overhanging top, and the back moves forward so its slots close on all sides. Constants in `src/ideas/meja-buku.ts`: `OVERHANG_MM = 20` (top past each side's outer face), `BACK_INSET_MM = 20` (back's rear face in from the sides' rear edge), `TAB_MM = 40` (tab length along its edge). With `ih = h − 2t`, `zt = Math.round(d / 4)`, `yb = Math.round(ih / 4)`, `bw = w − 2 × OVERHANG_MM − 4t`, `bz = −(d / 2 − BACK_INSET_MM − t / 2)`:

| Part | size (body) | assembled pos | features (Part-local `at`, `size`) |
| --- | --- | --- | --- |
| side ×2, Step 1 | [2t, ih, d] | [±(w/2 − OVERHANG_MM − t), ih/2, 0] | 2 tabs `side-top` at [0, ih/2 + t, ±zt], size [2t, 2t, TAB_MM]; 2 slots `back-side` at [0, ±yb, bz], size [2t, TAB_MM, t] |
| back ×1, Step 2 | [bw, ih, t] | [0, ih/2, bz] | 4 tabs `back-side` at [±(bw/2 + t), ±yb, 0], size [2t, TAB_MM, t] |
| top ×1, Step 3 | [w, 2t, d] | [0, h − t, 0] | 4 slots `side-top` at [±(w/2 − OVERHANG_MM − t), 0, ±zt], size [2t, 2t, TAB_MM] |

Exploded transforms keep today's 150 mm offsets. At the defaults (w 600, d 300, h 300, t 5): side [10, 290, 300] at [±275, 145, 0], cut [10, 300, 300], 2 layers; back [540, 290, 5] at [0, 145, −127.5], cut [560, 290, 5], 1 layer; top [600, 10, 300] at [0, 295, 0], cut [600, 10, 300], 2 layers.

Joints, in this order:

| id | method | a → b | Step | text |
| --- | --- | --- | --- | --- |
| `back-side` | tab-slot | back → side | 2 | Masukkan lidah di ujung kiri dan kanan Belakang ke celah pada tiap Sisi sampai ujungnya rata dengan sisi luar. Celah yang pas menahan Belakang tanpa lem. |
| `side-top` | tab-slot | side → top | 3 | Tekan Atas ke bawah sampai lidah kedua Sisi masuk ke celahnya dan rata dengan permukaan Atas. Sambungan ini mengunci rangka tanpa lem; beri setitik lem pada lidah bila ingin permanen. |

Steps:
1. **Siapkan sisi**: Untuk tiap Sisi, rekatkan lapisan kardus dengan lem dan tunggu kering. Potong bentuknya lengkap dengan lidah di tepi atas, lalu potong celah untuk Belakang. Ukuran dan letaknya ada di Daftar bagian.
2. **Pasang belakang**: Potong Belakang lengkap dengan lidah di kedua ujungnya. Berdirikan kedua Sisi, lalu pasang Belakang di antaranya.
3. **Pasang atas**: Rekatkan lapisan Atas dan tunggu kering, lalu potong celahnya tepat pada garis agar sambungan rapat. Letakkan Atas di atas rangka.

Why this holds without glue: the top's slots fix both sides, the sides' slots hold the back's tabs, and the back keeps the frame square. Load pushes the top down onto the tabs. The owner's physical build and load test decide whether the 5 kg rating stands.

## Tasks
1. Rename the split overlap from `Joint` to `Splice` in code, so `Joint` is free. In `src/fit/types.ts`: `type Splice = { id, partId, a, b, overlapMm }`, `Fit.splices` replaces `Fit.joints`, `FitStatus` `'fits-with-joints'` becomes `'fits-with-splices'`. Splice ids are `${partId}-s${n}`. `fitSummary` returns `spliceCount`; the status label is "Pas dengan sambungan tumpang" and the count reads "`n` sambungan tumpang". Behaviour is otherwise unchanged. The detail panel's own `JOINT_OVERLAP_MM` is replaced in task 6, which already owns that file.
   Files: `src/fit/types.ts`, `src/fit/fit.ts`, `src/fit/fit.test.ts`, `src/fit/summary.ts`, `src/fit/summary.test.ts`, `src/components/idea-page/FitSummary.tsx`
   ✓ unit: defaults on maxSheet [300, 300] give splices `back-s1` and `top-s1` and status `fits-with-splices`; `fitSummary` gives "Pas dengan sambungan tumpang" and `spliceCount` 2
   ✓ no identifier or string `joint` (any case) is left in `src/fit/` or `FitSummary.tsx`
2. Add Joints and features to the Idea data, and give `meja-buku` its Joints. In `src/ideas/types.ts`: `Box = { at: Vec3; size: Vec3 }` (centre relative to the Part's body centre, Part-local mm, integer size), `Feature = Box & { kind: 'tab' | 'slot'; joint: string }`, `JointMethod = 'tab-slot' | 'slot-lock' | 'glue' | 'tie'`, `Joint = { id; method; a; b; step; text }`, `Part.features: Feature[]` and `Idea.joints: Joint[]`. Write `meja-buku` exactly as in [meja-buku](#meja-buku). Add `src/ideas/joints.test.ts`, which checks the [Geometry rules](#geometry-rules) for every Idea in the registry at its default, min and max Params, each with t 2, 5 and 15; `tab-slot` is the only method it checks for mating. `fit()` keeps using `size` in this task, so expected Fit numbers change only where the back is narrower (`fit.test.ts`: the split back pieces become 195 long).
   Files: `src/ideas/types.ts`, `src/ideas/meja-buku.ts`, `src/ideas/meja-buku.test.ts`, `src/ideas/joints.test.ts` (new), `src/fit/fit.test.ts`
   ✓ unit: `parts(defaults, 5)` gives the default sizes and positions above, and the features of the table above with their numbers filled in
   ✓ unit: the geometry rules pass for every registry Idea; moving one slot of `top` by 1 mm makes the mating check fail (proven once while writing the test, not kept)
3. Fit on cut size. `FitPiece` gains `cutSize: Vec3`, `features: Feature[]` (relative to the piece's body centre) and `layers: number`. Every sheet check (shrink, split, `needsLargeSheet`, status) uses the cut size. A Part splits along the longest axis of its cut size, and pieces are laid from the cut box's low end along that axis (`offset` stays the piece's body centre in Part-local mm). Each piece gets the body, tabs and slots clipped to its span; a feature that clips to nothing is dropped, so a slot inside a seam's overlap shows on both pieces. `size` is the clipped body. `layers = Math.round(thickness-axis size / t)`.
   Files: `src/fit/types.ts`, `src/fit/fit.ts`, `src/fit/fit.test.ts`
   ✓ unit: defaults on maxSheet [800, 600] give side cut [10, 300, 300] with 2 layers, back cut [560, 290, 5] with 1 layer, top 2 layers
   ✓ unit: defaults on maxSheet [300, 300] give w 400; top pieces as before (2 × [225, 10, 300], offsets −87.5 and 87.5, 2 slots each); back cut 360 splits into 2 pieces with cut length 205, body length 195, offsets −72.5 and 72.5, and 2 tabs each
   ✓ unit: `{ w: 400, d: 400, h: 400 }` on maxSheet [300, 300] resolves to `{ w: 400, d: 300, h: 300 }` (the side's tabs now count)
   ✓ unit: piece cut lengths along the split axis sum to the Part's cut length plus 50 × (n − 1)
4. Steps explain their Joints. Add `src/ideas/joints.ts` with `JOINT_METHOD_LABELS` (`tab-slot` "Lidah dan celah", `slot-lock` "Celah silang", `glue` "Lem", `tie` "Ikat"), `JOINT_TERMS` (the six rows of [Pictures](#pictures): `{ key, label, picture, definition(overlapMm) }`) and `jointsOfStep(joints, n)` (Joints of Step `n`, in Idea order). In Step mode, under the Step text, list the Step's Joints, each as its method picture (96 px wide, `alt` = label), the bold method label and the Joint text. Below "Daftar bagian" on the Idea page, add a prerendered section "Cara merakit": first "Istilah", one figure per Joint method this Idea uses (picture 160 px wide, caption = label and definition), then an ordered list with each Step's title, text and Joint lines as in Step mode. Each JSON-LD `HowToStep` text becomes the Step text followed by `<label>: <text>` for each of its Joints, joined with spaces. `LazyViewer` and `Viewer` take a `joints` prop next to `steps`.
   Files: `src/ideas/joints.ts` (new) + test, `src/viewer/StepControls.tsx`, `src/viewer/Viewer.tsx` (prop only), `src/viewer/LazyViewer.tsx`, `src/components/idea-page/AssemblySteps.tsx` (new), `src/components/idea-page/IdeaPage.tsx`, `src/lib/seo.ts`, `src/lib/seo.test.ts`, `tests/dist/idea-page.test.ts`
   ✓ built `ideas/meja-buku/index.html` has the "Cara merakit" heading, one "Istilah" figure (`/joints/tab-slot.svg`, alt "Lidah dan celah", with its definition), 3 Step list items and the `side-top` Joint text, without JS; it has no `slot-lock`, `glue` or `tie` picture
   ✓ JSON-LD step 3 text ends with "Lidah dan celah: " plus the `side-top` text
   ✓ Step 2 in Step mode shows the tab-slot picture, "Lidah dan celah" and the `back-side` text
5. Jointed meshes in the viewer. Add a pure, three-free `src/viewer/pieceGeometry.ts`: `pieceBoxes(piece) → { body: Box[]; tabs: Box[] }` in piece-local mm. `body` is the piece's body minus its slots: cut the in-plane axis with the lower index at every slot edge, subtract the slots crossing each strip from the other in-plane axis, keep the remaining intervals as boxes of full thickness, and merge neighbouring strips with equal intervals. `tabs` are the piece's tabs. In `Viewer.tsx`, each mesh instance becomes a group at its transform with one mesh for the merged body boxes and one for the merged tabs (`mergeGeometries` from `three/examples/jsm/utils/BufferGeometryUtils.js`), with UVs set from each vertex's two in-face coordinates in mm ÷ 200 so the texture runs on across boxes. Tapping either mesh selects the piece; camera framing uses the body mesh. Tabs draw in a joint material (`getJointMaterial()` in `cardboardMaterial.ts`, flat `#1f9d87` = `--color-leaf-500`, which stands out from kraft; roughness 0.9) while highlighted: when a piece is selected, every tab of every Joint that involves its Part, on any piece, at full opacity; in Step mode on Step `n`, every tab of the Step's Joints. Otherwise tabs use the same material as their body. The callout shows the piece's cut size and draws its dimension lines around the cut box.
   Files: `src/viewer/pieceGeometry.ts` (new) + test, `src/viewer/Viewer.tsx`, `src/viewer/Callout.tsx`, `src/viewer/cardboardMaterial.ts`
   ✓ unit: body boxes never overlap, stay inside the body, avoid every slot, and their volume is the body volume minus the slot volumes; a piece without slots gives exactly one body box equal to its size
   ✓ with "Urai" at the end, the top shows 4 holes and each side shows 2 tabs and 2 holes
   ✓ select a Sisi: the tabs of both sides and the back's 4 tabs turn green, and the callout reads "300 × 300 × 10 mm"
   ✓ Step 3: the sides' tabs turn green; Step 2: the back's tabs
   [human] the tabs and holes read clearly on a phone, and scrubbing stays smooth
6. Cut list with layers, tabs and slots. Add `src/fit/cutNotes.ts`: `cutNotes(piece) → string[]`, one line per group of features of the same kind, size and edge distances, tabs first, in feature order. A distance is the rounded mm from the feature to the nearer body edge on one in-plane axis (a tie takes the first word: kiri, bawah, belakang); a tab is measured only along the edge it sits on. When a group has features on both sides of an axis, the edge words join with "/" in the order kiri/kanan, bawah/atas, belakang/depan. Formats: tab `<n> lidah <along> × <out> mm di tepi <edge>, <d> mm dari tepi <edge>`; slot `<n> celah <a> × <b> mm, <d1> mm dari tepi <edge1> dan <d2> mm dari tepi <edge2>` (in-plane axes in x, y, z order); a slot with distance 0 on an axis is `<n> takik <a> × <b> mm di tepi <edge1>, <d2> mm dari tepi <edge2>`. The Parts table shows the cut size, a "`n` lapis" chip when layers > 1, and the notes under the label. The detail panel shows the cut size, a "Lapisan" row when layers > 1, the notes, and a "Sambungan" list with `<method label> dengan <other Part label> · Langkah <n>` for each Joint of the piece's Part; `LazyViewer` passes `joints` to it.
   Files: `src/fit/cutNotes.ts` (new) + test, `src/fit/fit.ts` (export `SPLICE_OVERLAP_MM`), `src/components/idea-page/PartsTable.tsx`, `src/components/idea-page/IdeaPage.tsx` (`toRow`), `src/components/idea-page/AssemblySteps.tsx` (two terms), `src/viewer/DetailPanel.tsx` (imports `SPLICE_OVERLAP_MM` instead of its own `JOINT_OVERLAP_MM`), `src/viewer/LazyViewer.tsx` (one prop), `tests/dist/idea-page.test.ts`
   ✓ unit, defaults: Sisi gives "2 lidah 40 × 10 mm di tepi atas, 55 mm dari tepi belakang/depan" and "2 celah 40 × 5 mm, 52 mm dari tepi bawah/atas dan 20 mm dari tepi belakang"; Atas gives "4 celah 10 × 40 mm, 20 mm dari tepi kiri/kanan dan 55 mm dari tepi belakang/depan"; Belakang gives "4 lidah 40 × 10 mm di tepi kiri/kanan, 52 mm dari tepi bawah/atas"
   ✓ built `ideas/meja-buku/index.html` shows "300 × 300 × 10", "2 lapis" and the Atas slot line without JS; "600 × 300 × 10" stays
   ✓ select Belakang: the panel shows "Lidah dan celah dengan Sisi · Langkah 2"
   ✓ "Istilah" also shows "Lapis" when a piece of the current Fit has more than 1 layer (meja-buku defaults, in the built HTML) and "Sambungan tumpang" when the Fit has a Splice (maxSheet [300, 300]; its definition reads "50 mm")
   [human] the owner cuts and assembles meja-buku from the cut list and Steps alone, and it locks without glue
