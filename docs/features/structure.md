# Structure: computed load rating and thin cardboard

## Scope
Every Idea states the weight it really holds, computed from its structure for the Visitor's Params and cardboard thickness ([ADR-009](../decisions/adr-009-load-rating.md)), and every Idea holds its design load on thin cardboard (2 mm, e.g. grocery-delivery boxes) as well as on thick. Thin cardboard gets more glued layers; Parts that bend get a stiffener where layers alone cannot reach the load. Owner request on LES-305; the assessment there shows why the typed ratings did not hold.

## Not
A physics engine or finite elements, a dynamic or impact load, point loads other than the ones listed, a board-grade or flute input, flute-direction advice in the cut list, per-Idea correction factors, more than 4 layers, a separate thin-cardboard Idea, a thickness range per Idea (every Idea must cover the whole Stock range 2–15 mm; add a range by amending ADR-009 when a future Idea cannot), rating state in the URL, the rating in the OG image or the no-WebGL drawing, changes to `fit()` beyond exporting `layerCount`, changes to the viewer

## Method
[LOAD-RATING.md](../LOAD-RATING.md) is the single source for the calculation: Terms (Member kinds, Check, LoadRating, load case), Board (table and constants), Formulas, Layers (the layer rule), How to rate an Idea, Design rules, Display and Calibration. This spec only adds the code contract and the per-Idea work; where they differ, the guideline wins and this spec is fixed.

## Contract
Types (`src/ideas/types.ts`):
```ts
export type Member =
  | { kind: 'plate'; part: string; span: number; width: number; share: number }
  | { kind: 'rib'; part: string; height: number; span: number; load: 'uniform' | 'point'; share: number }
  | { kind: 'panel'; part: string; height: number; width: number; share: number }
  | { kind: 'tabs'; joint: string; bearing: 'flat'; count: number; width: number; share: number }
  | { kind: 'tabs'; joint: string; bearing: 'edge'; count: number; share: number }
export type CheckMode = 'bend' | 'sag' | 'crush' | 'buckle' | 'bearing'
export type Check = { member: Member; mode: CheckMode; kg: number }
export type LoadRating = { kg: number; governing: Check; checks: Check[] }
```
`Board` = `{ thickness: number; linerMm: number; ectNPerMm: number; fctMPa: number }` in `src/structure/board.ts`.

API (`src/structure/rate.ts` unless named):
- `board(t: number): Board` (`src/structure/board.ts`, with the constants)
- `capacityKg(member: Member, layers: number | { a: number; b: number }, t: number, spliced?: boolean): number` — the smallest check of one Member at the given layers (a number for `plate`, `rib`, `panel`; `{ a, b }` for `tabs`)
- `rateMembers(members: Member[], parts: Part[], joints: Joint[], t: number, spliced?: ReadonlySet<string>): LoadRating` — every check of every Member; layers from `parts` by id, tabs layers through the Joint's `a` and `b`; `spliced` = Part ids the Fit split. Checks in Member order, then mode order as in the Member table.
- `rate(idea: Idea, params: ParamValues, t: number, spliced?: ReadonlySet<string>): LoadRating` = `rateMembers(idea.structure(params, t), idea.parts(params, t), idea.joints, t, spliced)` (task 2, once `Idea` has `structure`)
- `layersFor(targetKg: number, kgAt: (n: number) => number, min = 1): number` — the fewest layers in `min…MAX_LAYERS` with `kgAt(n) ≥ targetKg`, else `MAX_LAYERS`

Display: `formatKg(kg)` in `src/lib/format.ts`, as LOAD-RATING → Display.

## Load cases

| Idea | `targetKg` | `loadCase` (UI copy) |
| --- | --- | --- |
| meja-buku | 5 | Beban merata di atas Atas. |
| rak-buku | 6 | Beban merata di ketiga Papan rak, sepertiganya per papan. |
| kotak-dokumen | 3 | Isi kotak, diangkat dengan dua tangan di bawah kedua ujungnya. |
| kotak-snack | 1 | Isi nampan, diangkat dengan dua tangan di bawah kedua ujungnya. |
| kotak-perkakas | 3 | Isi kotak, dibawa dengan Gagang. |

## Tasks
1. **Structure engine** (`src/structure/board.ts`, `src/structure/rate.ts`, `src/structure/rate.test.ts`; `Member`, `CheckMode`, `Check`, `LoadRating` types in `src/ideas/types.ts`; `export` on `layerCount` in `src/fit/fit.ts`). Pure, no React, three or browser API, like `fit()`. Implements LOAD-RATING → Board, Formulas and Layers exactly, with the Contract: `board`, `capacityKg`, `rateMembers`, `layersFor`. Changes no Idea; tests build their own Parts and Joints.

   ✓ unit, against hand-computed values at share 1 (±1 %): plate n 2, t 5, span 556, width 300 → bend 1.86 kg, sag 1.14 kg; rib n 2, t 2, height 80, span 556, uniform → bend 2.41 kg, sag 9.72 kg; panel n 2, t 2, height 296, width 300 → buckle 2.73 kg, crush 47.1 kg; flat tabs 4 × 40, t 2, nb 2 → 3.59 kg; edge tabs 2, t 5, na 2, nb 2 → 4.93 kg
   ✓ unit: `board()` at 2, 3, 4, 5, 6, 9, 10, 15; `K_SPLICE` halves `bend` only; `share` 0.5 doubles a check; `layersFor` returns `min` when it already holds, the first n that holds, and `MAX_LAYERS` when none does
2. **Idea structure data and computed rating.** In `Idea`, replace `loadRatingKg` with `targetKg`, `loadCase` and `structure: (p: ParamValues, t: number) => Member[]` (values: Load cases). Each Idea's `structure()` uses the locals of its `parts()` for today's geometry:

   | Idea | Members |
   | --- | --- |
   | meja-buku | plate `top` span `w − 2·OVERHANG_MM − 2t`, width `d`, share 1 · panel `side` height `ih`, width `d`, share 0.5 |
   | rak-buku | plate `shelf` span `w − 2t`, width `sd`, share 1/3 · tabs `shelf-side` flat 4 × `TAB_MM`, share 1/3 · panel `side` height `h/2`, width `d`, share 0.5 |
   | kotak-dokumen | plate `base` span `w − 2·INSET_MM`, width `d`, share 1 |
   | kotak-snack | plate `base` span `w − 2·INSET_MM`, width `d`, share 1 |
   | kotak-perkakas | plate `base` span `w − 2t`, width `d`, share 1 · tabs `base-end` flat 4 × `TAB_MM`, share 1 · rib `handle` height `GRIP_MM`, span `w − 2t`, point, share 1 · tabs `handle-end` edge 2, share 1 |

   Add `rate()` (Contract) to `src/structure/rate.ts` and `formatKg` (LOAD-RATING → Display) to `src/lib/format.ts`. The Idea page shows `Beban maksimal: ${formatKg(rating.kg)}` from `rate(idea, fit.params, t, spliced)`, where `t` is the thickness in use and `spliced` the `partId`s of `fit.splices`; the prerender uses the defaults and `DEFAULT_STOCK`. New `src/ideas/structure.test.ts`, for every `catalog` Idea at all-min, default and all-max Params and `t` ∈ {2, 5, 15}: every Member names an existing Part or Joint, a `tabs` Joint is `tab-slot` with ≥ `count` tabs, share is in (0, 1], every check is finite and > 0. `tests/dist/idea-page.test.ts` expects the rating from `rate()` at the defaults instead of the literal `5 kg`. `content.md` and BUILDER.md already describe the new fields.

   ✓ unit: at the defaults and t 5, meja-buku rates about 1 kg (governing: `top` sag) and kotak-perkakas about 0.5 kg (`handle` bend); the numbers come from `rate()`, never typed
   ✓ build: `ideas/meja-buku/index.html` holds `Beban maksimal:` with the computed value
3. **Rating explained on the page** (new `src/components/idea-page/LoadRating.tsx`, `IdeaPage.tsx`, `MODE_LABELS` in `src/structure/rate.ts`). Under the pitch:
   - `Beban maksimal: <kg>` (as task 2) and the `loadCase` line.
   - When `rating.kg < targetKg`: "Di bawah target <targetKg> kg untuk ukuran dan tebal kardus ini. Pakai kardus lebih tebal atau kecilkan ukurannya."
   - A `<details>` "Cara menghitung" (works without JS): one line per check, weakest first, `<subject>: <mode> pada <kg>`; the first line ends with ` (penentu)`. Subject: the Part label, or `Lidah <a label> ke <b label>` for `tabs`. Modes: `bend` patah, `sag` melendut, `crush` remuk, `buckle` tertekuk, `bearing` remuk. Then: "Dihitung untuk kardus <t> mm dari kekuatan kardus gelombang, dengan memperhitungkan udara lembap, beban yang dibiarkan berbulan-bulan dan faktor aman 1,5."
   - The block follows the Params, thickness and Stock like the Fit badge.

   ✓ unit: the check lines sort ascending and mark only the first; the below-target line shows only below target
   ✓ build: meja-buku HTML holds "Cara menghitung" and "(penentu)"
   ✓ browser: moving the Lebar slider to max lowers the rating; thickness 2 shows the below-target line until task 4 lands
4. **Meja Buku holds 5 kg on thin cardboard.** `meja-buku.ts` + test.
   - Layers (`n` per Part, Layer rule): `side` (min 2, `side` panel), `top` (min 2, `top` plate), new `apron` (min 1, `apron` rib), `back` (min 1, `back` panel). Sizes, placements and features use `nS·t`, `nT·t`, `nA·t`, `nB·t` where they use `2t` or `t` today (`ih = h − nT·t`, `bw = w − 2·OVERHANG_MM − 2·nS·t`, side x `±(w/2 − OVERHANG_MM − nS·t/2)`).
   - New Part `apron` "Penguat depan" ×1, Step 3: body `[bw, APRON_MM, nA·t]` with `APRON_MM = 80`, glued under the front edge of `top`: its top face on the top's underside, its front face `BACK_INSET_MM` in from the top's front edge, between the sides' inner faces. Exploded with `top`.
   - New Joint `apron-top`, method `glue`, apron → top, Step 3: "Rekatkan Penguat depan rata di bawah tepi depan Atas dengan lem sepanjang tepinya dan tunggu kering sebelum Atas dipasang. Lidah dan celah tidak bisa membuat keduanya bekerja sebagai satu balok, jadi bagian ini memakai lem." Step 3 text says to glue the Penguat before placing Atas.
   - `structure()`: plate `top` span `d − 2·BACK_INSET_MM`, width `bw`, share 1 · rib `apron` height `APRON_MM`, span `bw + nS·t`, uniform, share 0.5 · panel `back` height `ih`, width `bw`, share 0.5 · panel `side` height `ih`, width `d`, share 0.5.
   - `usage()` uses the same layers, so Items still rest on the top face.

   ✓ unit: at the defaults `rate()` ≥ 5 kg for every t in 2…15; at t 2 the top has 4 layers and the apron 3, at t 5 both have 2 (assessment estimates: 5.5 kg at 2 mm, 7 kg at 5 mm)
   ✓ unit: catalog, joints and usage tests pass unchanged
5. **Rak Buku holds 6 kg on thin cardboard.** `rak-buku.ts` + test.
   - Layers (Layer rule): `side` (min 2, `side` panel), new `lip` (min 1, `lip` rib), `shelf` (min 2, `shelf` plate, after `lip`), `back` (min 1, `back` panel). `iw = w − 2·nS·t`.
   - New Part `lip` "Penguat rak" ×3, Step 3: body `[iw, LIP_MM, nL·t]` with `LIP_MM = 60`, glued under the front edge of each shelf, front faces flush. The bottom shelf rises so its lip stands on the floor: `ys[0] = LIP_MM + nP·t/2`.
   - New Joint `lip-shelf`, method `glue`, lip → shelf, Step 3, text in the style of task 4. New Joint `shelf-back`, tab-slot, shelf → back, Step 3: 3 flat tabs per shelf on its back edge at x 0 and `±iw/3`, `[TAB_MM, nP·t, nB·t]`, into slots in `back`.
   - `structure()`: plate `shelf` span `sd − nL·t`, width `iw`, share 1/3 · rib `lip` height `LIP_MM`, span `iw + nS·t`, uniform, share 1/6 · tabs `shelf-side` flat 4 × `TAB_MM`, share 1/3 · tabs `shelf-back` flat 3 × `TAB_MM`, share 1/6 · panel `side` height `h/2`, width `d`, share 0.5 · panel `back` height `h/2`, width `iw`, share 0.5.
   - `usage()`: books on the lower shelves slide out under the lip above them; shrink them to fit, as the Usage rules already allow.

   ✓ unit: at the defaults `rate()` ≥ 6 kg for every t in 2…15 (estimates: 7.5 kg at 2 mm, 6 kg at 5 mm)
   ✓ unit: catalog, joints and usage tests pass unchanged
6. **Kotak Perkakas holds 3 kg on thin cardboard.** `kotak-perkakas.ts` + test.
   - Layers (Layer rule, in this order): `handle` and `end` share one count `nH = nE` (min 2, the smaller of the `handle` rib and the `handle-end` tabs at `{ a: n, b: n }`); `wall` (min 1, the smaller of the `wall` rib and the `wall-end` tabs at `{ a: n, b: nE }`); `base` (min 1, the smaller of the `base` plate and the `base-wall` tabs at `{ a: n, b: nW }`).
   - The base hangs between the long walls instead of the ends: `base` body `[iw, nB·t, d − 2·INSET_MM − 2·nW·t]`, its bottom flush with the walls' bottom edges at y `INSET_MM`; walls `[iw, h − INSET_MM, nW·t]` from y `INSET_MM` up. Joint `base-end` becomes `base-wall`, tab-slot, base → wall, Step 3: 3 flat tabs per long edge at x 0 and `±iw/3`, `[TAB_MM, nB·t, nW·t]`, into closed slots in each wall. Steps and Joint texts follow the new order (ends, walls, base, handle).
   - `GRIP_MM` 40 → 80; the handle stays above the walls.
   - `structure()`: plate `base` span `d − 2·INSET_MM − 2·nW·t`, width `iw`, share 1 · tabs `base-wall` flat 6 × `TAB_MM`, share 1 · rib `wall` height `h − INSET_MM`, span `iw + nE·t`, uniform, share 0.5 · tabs `wall-end` edge 4, share 1 · rib `handle` height `GRIP_MM`, span `iw + nE·t`, point, share 1 · tabs `handle-end` edge 2, share 1.

   ✓ unit: at the defaults `rate()` ≥ 3 kg for every t in 2…15 (estimates: 3 kg at 2 mm with a 4-layer handle, 4 kg at 5 mm)
   ✓ unit: catalog, joints and usage tests pass unchanged
7. **Kotak Dokumen and Kotak Snack hold their load on thin cardboard; the catalog guards it.** `kotak-dokumen.ts`, `kotak-snack.ts`, their tests, `src/ideas/structure.test.ts`.
   - Kotak Dokumen: layers (Layer rule) `wall` (min 1, the smaller of the `wall` rib and the `base-wall` tabs at `{ a: 1, b: n }`), then `base` (min 1, `base` plate). The walls stand on the floor, `[wl, h, nW·t]`; the base hangs between them, `[wl, nB·t, d − 2·INSET_MM − 2·nW·t]`, its bottom `INSET_MM` above the floor so the slots stay closed. Joint `wall-base` becomes `base-wall`, base → wall: 2 flat tabs per long edge at `±xq`, `[TAB_MM, nB·t, nW·t]`, into closed slots in each wall. The ends stand on the base as today. `structure()`: plate `base` span `d − 2·INSET_MM − 2·nW·t`, width `wl`, share 1 · tabs `base-wall` flat 4 × `TAB_MM`, share 1 · rib `wall` height `h`, span `wl`, uniform, share 0.5.
   - Kotak Snack: `base` layers (Layer rule, min 2, `base` plate); `structure()` as task 2.
   - `structure.test.ts` adds: for every `catalog` Idea at the defaults, `rate()` ≥ `targetKg` for every t in 2…15.

   ✓ unit: kotak-dokumen ≥ 3 kg and kotak-snack ≥ 1 kg for every t in 2…15 (estimates at 2 mm: 3.5 kg and 1 kg)
   ✓ unit: catalog, joints and usage tests pass unchanged

[human] On the dev server, each Idea shows a rating that follows the sliders and the thickness, and "Cara menghitung" names the Part that limits it. The owner builds Meja Buku and one box from 2 mm delivery cardboard and from 5 mm cardboard and load-tests them (content → Publishing).

## Calibration
As LOAD-RATING → Calibration.
