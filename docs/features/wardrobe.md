# Wardrobe: Lemari Pakaian for folded clothes

## Scope

The sixth Idea, `lemari-pakaian`: a two-module cardboard wardrobe for folded clothes, sized by the visitor's own cardboard. Owner request on LES-313 — too many clothes without a place in the room. It shipped as a draft and the owner asked on LES-375 to publish it before its physical load test, so the home list, prerender, OG images and sitemap now include it; the load test still follows content → Publishing. The Idea adds one Item kind, `shirt`, so the usage simulation shows clothes.

The wardrobe is shelves, not a hanging rail: a rail needs a rod that is not cardboard, which the entities and BUILDER → Never do not allow. The pitch says "pakaian lipat" so the guide promises only folded storage.

## Not

A hanging rail or rod, drawers, doors or hinged lids (ADR-008: hinged lids need an amendment), a `tie` or `slot-lock` Joint, new entities or Idea fields, changes to `fit()`, the catalog test, the viewer beyond the `shirt` pieces, per-Idea UI code, a draft badge or a draft list in the UI, publishing the Idea (owner gate, see Publishing)

## Design

### Why two modules

ADR-005 shrinks Params before it splits a Part, and `catalog.test.ts` requires the defaults to fit the default kardus (800 × 600) with status `fits`. A single side at 1400 mm cannot be cut from that sheet at any thickness: the shrink loop stops at the height minimum and the Part splits, so the default Fit would need Splices and the catalog guard would fail. Two stacked modules keep every Part under the sheet at every Param and thickness — the sides, backs and shelves are module-sized, and the total height is the sum — while no Part needs a Splice at the default kardus. The seam is a real Joint (`side-seam`, `back-seam`), so the load path is closed, and `structure()` rates the seam tabs as `edge` bearing.

The sides stand inset on a floor plate (as kotak dokumen's walls stand on its base) instead of on the floor, so the lowest shelf is a shelf and not a notch at the bottom edge of a side.

### Params and constants

`w` Lebar 500–640 (600) · `d` Kedalaman 300–450 (400) · `h` Tinggi 1200–1500 (1400). `INSET_MM = 20`, `TAB_MM = 40`, `LIP_MM = 60`, `BASE_LAYERS = 2`, `TOP_LAYERS = 2`. `TARGET_KG = 6`.

Locals: `baseT = 2t`, `topT = 2t`, `module = round((h − baseT) / 2)`, `total = baseT + 2·module`, `seamY = baseT + module`, `iw = w − 2·INSET_MM − 2·nS·t`, `sideX = w/2 − INSET_MM − nS·t/2`, `bz = −(d/2 − INSET_MM − nB·t/2)`, `sd = d − INSET_MM − nB·t`, `sz = (INSET_MM + nB·t)/2`, `zq = round(sd/4)`, `zEdge = round(d/4)`, `ybL = round(module/4)`, `upperBackH = module − topT`, `upperBackY = seamY + upperBackH/2`, `ybU = round(upperBackH/4)`, `lowerShelfY = baseT + module/2`, `middleShelfY = seamY + nP·t + 10`, `upperShelfY = baseT + 3·module/2`, `lipZ = d/2 − nL·t/2`, `topY = total − topT/2`, `xq = round(iw/4)`, `backTabX = [0, iw/3, −iw/3]`. `nS`, `nB`, `nP`, `nL` are the layer counts from `layers(p, t)` (LOAD-RATING → Layers), shared by `parts()`, `structure()` and `usage()`.

`middleShelfY` sits `nP·t + 10` above the seam so its slots keep 10 mm of cardboard from the edge of the upper side and the upper back, which is the slot clearance rule at every thickness.

| Part | size (body) | assembled pos · explode offset | features (Part-local `at`, `size`) |
| --- | --- | --- | --- |
| `side` Sisi bawah ×2, Step 1 | `[nS·t, module, d]` | `[±sideX, baseT + module/2, 0]` · `[±150, 0, 0]` | 2 tabs `side-base` at `[0, −module/2 − baseT/2, ±zEdge]`, `[nS·t, baseT, TAB_MM]`; 2 slots `back-side` at `[0, ±ybL, bz]`, `[nS·t, TAB_MM, nB·t]`; 2 slots `shelf-side` at `[0, 0, sz ± zq]`, `[nS·t, nP·t, TAB_MM]`; 2 slots `side-seam` at `[0, module/2 − TAB_MM/2, ±zEdge]`, `[nS·t, TAB_MM, TAB_MM]` |
| `side-upper` Sisi atas ×2, Step 4 | `[nS·t, module, d]` | `[±sideX, seamY + module/2, 0]` · `[±150, 0, 0]` | 2 tabs `side-seam` at `[0, −module/2 − TAB_MM/2, ±zEdge]`, `[nS·t, TAB_MM, TAB_MM]`; 4 slots `shelf-upper-side` at `[0, middleShelfY − seamY − module/2, sz ± zq]` and `[0, upperShelfY − seamY − module/2, sz ± zq]`, `[nS·t, nP·t, TAB_MM]`; 2 slots `back-upper-side` at `[0, ±ybU − topT/2, bz]`, `[nS·t, TAB_MM, nB·t]`; 2 slots `top-side` at `[0, module/2 − topT/2, ±zEdge]`, `[nS·t, topT, TAB_MM]` |
| `base` Alas ×1, Step 1 | `[w, baseT, d]` | `[0, baseT/2, 0]` · none | 4 slots `side-base` at `[±sideX, 0, ±zEdge]`, `[nS·t, baseT, TAB_MM]` |
| `top` Atas ×1, Step 5 | `[iw, topT, d]` | `[0, topY, 0]` · `[0, 150, 0]` | 4 tabs `top-side` at `[±(iw/2 + nS·t/2), 0, ±zEdge]`, `[nS·t, topT, TAB_MM]` |
| `back-lower` Belakang bawah ×1, Step 2 | `[iw, module, nB·t]` | `[0, baseT + module/2, bz]` · `[0, 0, −150]` | 4 tabs `back-side` at `[±(iw/2 + nS·t/2), ±ybL, 0]`, `[nS·t, TAB_MM, nB·t]`; 3 slots `shelf-back` at `[backTabX, 0, 0]`, `[TAB_MM, nP·t, nB·t]`; 2 slots `back-seam` at `[±xq, module/2 − TAB_MM/2, 0]`, `[TAB_MM, TAB_MM, nB·t]` |
| `back-upper` Belakang atas ×1, Step 4 | `[iw, upperBackH, nB·t]` | `[0, upperBackY, bz]` · `[0, 0, −150]` | 2 tabs `back-seam` at `[±xq, −upperBackH/2 − TAB_MM/2, 0]`, `[TAB_MM, TAB_MM, nB·t]`; 4 tabs `back-upper-side` at `[±(iw/2 + nS·t/2), ±ybU, 0]`, `[nS·t, TAB_MM, nB·t]`; 6 slots `shelf-upper-back` at `[backTabX, middleShelfY − upperBackY, 0]` and `[backTabX, upperShelfY − upperBackY, 0]`, `[TAB_MM, nP·t, nB·t]` |
| `shelf` Papan rak bawah ×1, Step 3 | `[iw, nP·t, sd]` | `[0, lowerShelfY, sz]` · `[0, 0, 150]` | 4 tabs `shelf-side` at `[±(iw/2 + nS·t/2), 0, ±zq]`, `[nS·t, nP·t, TAB_MM]`; 3 tabs `shelf-back` at `[backTabX, 0, −sd/2 − nB·t/2]`, `[TAB_MM, nP·t, nB·t]` |
| `shelf-upper` Papan rak atas ×2, Step 5 | `[iw, nP·t, sd]` | `[0, middleShelfY, sz]`, `[0, upperShelfY, sz]` · `[0, 0, 150]` | 4 tabs `shelf-upper-side` at `[±(iw/2 + nS·t/2), 0, ±zq]`, `[nS·t, nP·t, TAB_MM]`; 3 tabs `shelf-upper-back` at `[backTabX, 0, −sd/2 − nB·t/2]`, `[TAB_MM, nP·t, nB·t]` |
| `lip` Penguat rak bawah ×1, Step 3 | `[iw, LIP_MM, nL·t]` | `[0, lowerShelfY − nP·t/2 − LIP_MM/2, lipZ]` · `[0, 0, 150]` | none |
| `lip-upper` Penguat rak atas ×2, Step 5 | `[iw, LIP_MM, nL·t]` | `[0, middleShelfY − nP·t/2 − LIP_MM/2, lipZ]`, `[0, upperShelfY − nP·t/2 − LIP_MM/2, lipZ]` · `[0, 0, 150]` | none |

| Joint | a → b | Step | text |
| --- | --- | --- | --- |
| `side-base` | side → base | 1 | Tancapkan lidah di tepi bawah tiap Sisi bawah ke celah Alas sampai Sisi berdiri rapat. Beri setitik lem pada lidah bila lemari sering dipindahkan. |
| `back-side` | back-lower → side | 2 | Masukkan keempat lidah Belakang bawah ke celah pada kedua Sisi bawah sampai ujungnya rata dengan sisi luar. Celah yang pas menahan Belakang tanpa lem. |
| `shelf-side` | shelf → side | 3 | Masukkan lidah di kedua ujung Papan rak bawah ke celah pada Sisi bawah. Celah menahan papan sehingga tidak turun saat diberi pakaian, tanpa lem. |
| `shelf-back` | shelf → back-lower | 3 | Masukkan ketiga lidah di tepi belakang Papan rak bawah ke celah pada Belakang bawah sampai ujungnya rata dengan sisi luar. |
| `lip-shelf` | lip → shelf | 3 | Rekatkan Penguat rak bawah rata di bawah tepi depan Papan rak bawah dengan lem sepanjang tepinya dan tunggu kering sebelum papan dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem. |
| `side-seam` | side-upper → side | 4 | Tancapkan lidah di tepi bawah tiap Sisi atas ke celah di tepi atas Sisi bawah, lalu tekan sampai kedua tepinya bertemu. Sambungan ini yang memikul tingkat atas, jadi potong celahnya pas. |
| `back-seam` | back-upper → back-lower | 4 | Tancapkan lidah di tepi bawah Belakang atas ke celah di tepi atas Belakang bawah sampai rata dengan permukaannya. |
| `back-upper-side` | back-upper → side-upper | 4 | Masukkan keempat lidah Belakang atas ke celah pada kedua Sisi atas sampai ujungnya rata dengan sisi luar. |
| `shelf-upper-side` | shelf-upper → side-upper | 5 | Masukkan lidah di kedua ujung tiap Papan rak atas ke celah pada Sisi atas. Celah menahan papan sehingga tidak turun saat diberi pakaian, tanpa lem. |
| `shelf-upper-back` | shelf-upper → back-upper | 5 | Masukkan ketiga lidah di tepi belakang tiap Papan rak atas ke celah pada Belakang atas sampai ujungnya rata dengan sisi luar. |
| `lip-upper-shelf` | lip-upper → shelf-upper | 5 | Rekatkan Penguat rak atas rata di bawah tepi depan tiap Papan rak atas dengan lem sepanjang tepinya dan tunggu kering sebelum papan dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem. |
| `top-side` | top → side-upper | 5 | Tancapkan lidah Atas ke celah di tepi atas kedua Sisi atas sampai rata. Atas mengunci kedua sisi supaya lemari tidak bergoyang. |

Steps:
1. `Siapkan alas dan sisi bawah` — glue the Alas layers, cut the side slots; for each Sisi bawah glue its layers, cut it with its bottom tabs, and cut the slots for the Belakang bawah, the Papan rak bawah and the Sisi atas. Measurements are in the cut list.
2. `Pasang belakang bawah` — cut the Belakang bawah with its end tabs; lay the Alas down, tab both Sisi bawah into it, and slot the Belakang bawah into both sides level with their outer faces.
3. `Pasang papan rak bawah` — cut the Papan rak bawah with its tabs; tab it into the sides and the back, glue the Penguat rak bawah under its front edge, and let it dry.
4. `Pasang sisi atas dan belakang atas` — glue and cut the Sisi atas halves, tab them into the top edge of the Sisi bawah, then fit the Belakang atas into the upper sides and the top edge of the Belakang bawah.
5. `Pasang papan rak atas dan atas` — tab both Papan rak atas into the upper sides and the upper back, glue their Penguat rak under the front edges, and lastly tab the Atas into both upper sides.

### Load rating

Load case: an even load on the three Papan rak, a third per shelf. Members: plate `shelf` and plate `shelf-upper` (`span = sd − nL·t`, `width = iw`, share 1/3); rib `lip` and rib `lip-upper` (`height = LIP_MM`, `span = iw + nS·t`, uniform, share 1/6); tabs `shelf-side` and `shelf-upper-side` (flat, 4 × `TAB_MM`, share 1/3); tabs `shelf-back` and `shelf-upper-back` (flat, 3 × `TAB_MM`, share 1/6); tabs `side-seam` and `back-seam` (edge, 2, share 1/2 — the upper module's load crosses the seam there); panel `side`, `side-upper`, `back-lower`, `back-upper` (`height = module/2` between shelves, share 1/2). Layer counts: `side` is the smaller of its panel and its seam tabs, `back` the same, `shelf` the smaller of its plate and its two flat-tab Members, `lip` its rib. At the defaults and `t = 5` the design rates 6.5 kg, governed by the lip bending; at 2 mm it rates 8.2 kg with 4/4/4/2 layers (sides, back, shelves, lips).

### Usage

No Opening (an open wardrobe). Three shelf levels (`lowerShelfY`, `middleShelfY`, `upperShelfY`), two columns of two folded `shirt` Items per level, 12 Items. Each shirt rests on the shelf top or the shirt below; its footprint stays inside the shelf, and it slides forward out of the front until it is wholly outside the model.

`shirt` size in its own frame: `[width, height, depth]`, lying flat. Pieces: an accent body slab, a paper collar band on the top face at the front, and an ink placket down the front.

## Tasks

1. **Folded-clothes Item kind.**
   - `ItemKind` gains `'shirt'` (`src/ideas/types.ts`), `itemPieces('shirt', size)` in `src/viewer/itemShapes.ts`, its real-life size in `src/viewer/itemShapes.test.ts`, and the kind list and table row in [usage](usage.md).
   ✓ unit: at the real and quarter size every piece lies inside `size` and at least one piece is not `accent` (`itemShapes.test.ts`).
2. **Lemari Pakaian** (`src/ideas/lemari-pakaian.ts` + `lemari-pakaian.test.ts`, `src/ideas/index.ts`, `src/components/dock/ideaIcons.ts`). Registered in `catalog` only, never in `PUBLISHED`; the dock gets its `Shirt` icon.
   ✓ unit: `catalog.test.ts`, `joints.test.ts`, `usage.test.ts` and `structure.test.ts` pass for lemari-pakaian; `fit(idea, defaults, DEFAULT_STOCK).status` is `fits` and the cut list is the documented one; the rating holds 6 kg at every thickness from 2 to 15 mm at the defaults.
   ✓ build: no `ideas/lemari-pakaian/index.html`, no `og/lemari-pakaian.png`, no sitemap entry and no home link while it is a draft.
   ✓ dev server: `/ideas/lemari-pakaian` renders with sliders, explode, Step mode with its Joints, the cut list and the usage simulation showing folded clothes on every shelf.
   [human] owner: build at the default Params from 2 mm and 5 mm cardboard and load-test 6 kg (Publishing).

## Publishing (owner gate)

As in [content](content.md) → Publishing: the owner cuts the Idea at the default Params from the cut list and assembles it from the Steps alone, once from thin cardboard (2 mm) and once from standard cardboard (about 5 mm), each with the thickness set on the page so the layers match, then loads each build with 6 kg in the load case for a day. It passes when nothing sags visibly and no Joint opens. The owner reports on the phase parent issue. On LES-375 the owner published it before this test, as with the four P6 Ideas on LES-271; the test stays open, and a build that holds less than its rating means the board table is calibrated and the rating recalculated.
