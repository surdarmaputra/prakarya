# Prakarya — load rating guideline

The one place for how Prakarya computes the weight an Idea holds. Every load rating, layer count, test value and calibration follows this file. Decision: [ADR-009](decisions/adr-009-load-rating.md). Rollout and per-Idea work: [features/structure](features/structure.md). Change a number or a formula here first, then in `src/structure/`, in the same PR.

Units everywhere: mm, N, MPa (= N/mm²), kg. `t` = Stock thickness (mm), `n` = layers of a Part.

## Terms
- **Board**: the properties of one sheet of Stock, looked up from `t` (Board).
- **Layers** `n`: sheets of Stock glued face to face, as in [joints](features/joints.md) → Terms. A Part's layers = `layerCount(part, t)` in `src/fit/fit.ts` = its smallest size ÷ `t`, rounded.
- **Load case**: how the Idea is loaded when rated, in UI copy (`loadCase`), with its design load `targetKg`. The load is spread evenly unless the load case says otherwise (a hand on a handle is a point load).
- **Member**: one load-bearing role of a Part or Joint, returned by the Idea's `structure(p, t)`. `share` = the fraction of the Idea's whole load that reaches this Member (0 < share ≤ 1).

  | kind | fields | what it is | checks |
  | --- | --- | --- | --- |
  | `plate` | `part`, `span`, `width` | a flat (horizontal) Part loaded on its face, resting on two supports `span` apart, `width` wide | `bend`, `sag` |
  | `rib` | `part`, `height`, `span`, `load: 'uniform' \| 'point'` | a Part standing on its edge, `height` deep, resting on two supports `span` apart; `point` = all the load at mid-span | `bend`, `sag` |
  | `panel` | `part`, `height`, `width` | a standing Part that carries load down to the floor, `height` unbraced, `width` wide | `crush`, `buckle` |
  | `tabs` | `joint`, `bearing: 'flat' \| 'edge'`, `count`, `width` (flat only) | the tabs of a tab-slot Joint pushing load into their slots | `bearing` |

  `flat` tabs belong to a horizontal Part and press their face on the slot (contact = tab `width` × the slotted Part's thickness). `edge` tabs belong to a standing Part and press their cut edge on the slot (contact = the two Parts' thicknesses).
- **Check**: `{ member, mode, kg }`, the load the whole Idea may carry before that Member fails in that mode.
- **LoadRating**: `{ kg, governing, checks }`. `kg` = the smallest check, `governing` = that check. UI word: **beban maksimal**.

## Board
`board(t)` maps thickness to a conservative household board. `tf` = one liner's thickness, `ECT` = edge crush strength (N per mm of edge, the whole board), `FCT` = flat crush strength.

| `t` (mm) | board | `tf` (mm) | `ECT` (N/mm) | `FCT` (MPa) |
| --- | --- | --- | --- | --- |
| ≤ 2 | thin single wall (E/F flute, delivery boxes) | 0.15 | 3.5 | 0.25 |
| 3 | single wall, B flute | 0.18 | 4.5 | 0.20 |
| 4–5 | single wall, C flute | 0.20 | 5.5 | 0.15 |
| 6–9 | double wall | 0.20 | 7.5 | 0.15 |
| ≥ 10 | triple wall | 0.22 | 10 | 0.15 |

Constants:

| name | value | why |
| --- | --- | --- |
| `E` | 3000 MPa | liner modulus in the cross direction, the weaker one; a Visitor does not know the flute direction |
| `K_RH` | 0.6 | strength left at 80–85 % room humidity (Indonesian homes) |
| `K_DUR` | 0.55 | strength left under a load kept for months (creep) |
| `GAMMA` | 1.5 | safety factor for hand cutting, home gluing and reused board |
| `K_STIFF` | 0.5 | stiffness left after humidity and creep, for sag only |
| sag limit | `span / 100` | "nothing sags visibly" |
| `K_SPLICE` | 0.5 | bending strength left in a Part the Fit split (glued 50 mm overlap) |
| `MAX_LAYERS` | 4 | gluing time and warping; beyond 4, change the design |
| `g` | 9.81 m/s² | N → kg |

Strength factor `K = K_RH · K_DUR / GAMMA = 0.22`: a rating is about 1/4.5 of the load that breaks a fresh build in dry air.

## Formulas
Laminate of `n` layers of thickness `t` (`tf`, `ECT`, `FCT` from Board):

| quantity | formula | note |
| --- | --- | --- |
| bending stiffness per mm width | `D = E·tf·t²·n(n² + 2)/6` (N·mm) | liners only; one layer = `E·tf·t²/2`, two layers = 4× that |
| moment capacity per mm width | `M = 0.35·ECT·t·(n² + 2)/3` (N) | the outer liner crushes first; one liner ≈ 0.35·ECT |

Checks, as forces in N before the factors:

| Member | mode | formula |
| --- | --- | --- |
| `plate` | `bend` | `8·M·width / span` |
| `plate` | `sag` | `(span/100)·384·K_STIFF·D·width / (5·span³)` |
| `rib` | `bend` | `Mr = ECT·n·height²/6`; uniform `8·Mr/span`, point `4·Mr/span` |
| `rib` | `sag` | `EI = E·2·tf·n·height³/12`; uniform `(span/100)·(384/5)·K_STIFF·EI/span³`, point `(span/100)·48·K_STIFF·EI/span³` |
| `panel` | `crush` | `n·ECT·width` |
| `panel` | `buckle` | `π²·D·width / height²` (wide column, pinned at both ends, free sides) |
| `tabs` flat | `bearing` | `count·FCT·width·nb·t` |
| `tabs` edge | `bearing` | `count·ECT·na·nb·t` |

`na`, `nb` = layers of the Joint's Part `a` (tabs) and Part `b` (slots). Then:
1. strength modes (`bend`, `crush`, `buckle`, `bearing`) × `K`; `sag` stays as written;
2. `bend` × `K_SPLICE` when the Member's Part was split by the Fit;
3. check `kg = N / g / share`;
4. rating `kg` = the smallest check over all Members.

## Layers
Each load-bearing Part picks its own layer count, so thin cardboard gets more layers and thick cardboard fewer:

`n = layersFor(targetKg, n => capacityKg(<the Part's Member at n layers>), min)` = the fewest `n` in `min…MAX_LAYERS` whose Member holds `targetKg`, else `MAX_LAYERS`.

- An Idea computes all its counts once per `(p, t)` in a local `layers(p, t)` that `parts()`, `structure()` and `usage()` share.
- When a Part has two Members (e.g. a rib and its tabs), use the smaller of the two. When one count feeds another (edge tabs need both Parts' layers), fix the order in the Idea's spec task.
- `min` is 2 for Parts with tabs on their thin edge (sides, ends), 1 otherwise.
- Step and Joint texts never state a layer count ("rekatkan lapisannya"); the cut list shows it from Fit.

## How to rate an Idea
Follow these steps for a new Idea and for any change to a load-bearing Part.
1. **Load case.** Write how a person loads or carries it (`loadCase`) and the design load (`targetKg`). One load case per Idea: the one that is most likely and most severe (a carried box, not one resting on a table).
2. **Load path.** Trace the load from where it lands to the floor or the hand: which Part takes it first, what holds that Part up, down to the supports. Every Part and Joint on that path is a Member; Parts off the path are not.
3. **Member kind.** Horizontal Part between two supports → `plate`. Part on edge that spans → `rib`. Standing Part carrying load down → `panel`. Tabs that the load pushes into their slots → `tabs` (`flat` or `edge`). A tab that only locates a Part and carries no load is not a Member.
4. **Geometry.** `span` = between the supports' centres; `height` = the unbraced height (between shelves, not the whole side); `width` = the loaded width. Use the same locals as `parts()`.
5. **Share.** Split the load as it splits on the path: two equal sides 0.5 each; three shelves 1/3 each; a stiffener that carries half of a shelf 1/6. When unsure, give the Member the larger share.
6. **Layers.** Pick each Part's `n` with `layersFor` (Layers).
7. **Check.** At the default Params, the rating must be ≥ `targetKg` for every integer `t` from 2 to 15 mm (catalog test). If not, change the design (Design rules), not a constant.

## Design rules
What the formulas reward, in the order to try them:
- **Shorter spans.** `bend` ∝ 1/span, `sag` ∝ width/span³. Rest a plate on a third support (a back panel, a wall) before adding layers.
- **Ribs on edge.** A rib's strength grows with `height²` and its stiffness with `height³`; an 80 mm strip on edge outperforms four flat layers. A rib that stiffens a plate is glued along its length (Joint method `glue`, text says why); tabs alone cannot make them act as one beam.
- **Layers.** `D` grows about with `n³` and `M` with `n²`. Thin board benefits most.
- **Flat tabs over edge tabs.** A flat tab bears on `width × thickness`; an edge tab only on `thickness × thickness`. Hang horizontal Parts on flat tabs; give edge tabs more layers.
- **Hang, don't pull.** A tab-slot holds only when the load pushes the tab against the slot's cardboard. A Part that would pull its tab out of the slot is not supported.

## Worked example: Meja Buku at the defaults
`w` 600, `d` 300, `h` 300, with the P9-04 design (front stiffener under the top). Members: plate `top` (span `d − 40` = 260, width `bw`, share 1), rib `apron` (height 80, span `bw + nS·t`, uniform, share 0.5), panel `back` and panel `side` (height `ih`, share 0.5).

**t = 5** (C flute: `tf` 0.20, `ECT` 5.5); layers top 2, apron 2, back 1, side 2 → `bw` = 600 − 40 − 2·2·5 = 540, `ih` = 300 − 2·5 = 290.
- top: `D` = 3000·0.2·25·2·6/6 = 30 000; `M` = 0.35·5.5·5·6/3 = 19.25. bend = 8·19.25·540/260 = 319.8 N × 0.22 = 70.4 N → **7.17 kg**. sag = 2.6·384·0.5·30 000·540/(5·260³) = 92.0 N → 9.38 kg.
- apron: `Mr` = 5.5·2·80²/6 = 11 733; bend = 8·11 733/550 = 170.7 N × 0.22 / 9.81 / 0.5 → 7.65 kg; sag 26.5 kg.
- back: buckle = π²·D(1)·540/290² = 475 N → 21.3 kg. side: buckle → 47.4 kg.
- Rating **7.17 kg**, shown as `7 kg`, governed by the top bending.

**t = 2** (thin: `tf` 0.15, `ECT` 3.5); layers top 4, apron 3, back 2, side 2 → `bw` 552, `ih` 292. top bend → **5.60 kg**, top sag 6.90, apron 7.23, back 10.3, side 5.61. Rating **5.60 kg**, shown as `5,5 kg`: the same design holds its 5 kg target on delivery-box cardboard with more layers.

## Display
`formatKg(kg)` floors to 0.5 kg (never overstates) and writes a decimal comma: `7.17` → `7 kg`, `4.74` → `4,5 kg`, below 0.5 → `kurang dari 0,5 kg`. The page shows the rating for the Visitor's resolved Params and thickness, the load case, a warning below `targetKg`, and every check under "Cara menghitung".

## Code
| what | where |
| --- | --- |
| `Member`, `CheckMode`, `Check`, `LoadRating` types | `src/ideas/types.ts` |
| Board table and constants, `board(t)` | `src/structure/board.ts` |
| `capacityKg`, `rateMembers`, `rate`, `layersFor`, `MODE_LABELS` | `src/structure/rate.ts` |
| each Idea's `layers(p, t)` and `structure(p, t)` | `src/ideas/<slug>.ts` |
| hand-computed values from this file | `src/structure/rate.test.ts` |
| every Idea ≥ `targetKg` for t 2…15 | `src/ideas/structure.test.ts` |

## Calibration
A physical load test (content → Publishing) that holds less than the rating means this model is wrong for that board, not that the Idea needs its own number.
1. The owner reports on the phase issue: Idea, Params, thickness, layers built, the load and whether it held.
2. The lead lowers that thickness's Board row (`ECT` for bend/crush/edge tabs, `FCT` for flat tabs, `tf` for sag/buckle, whichever mode governed) until `rate()` gives the held load or less.
3. One PR changes this file and `board.ts` together, citing the test. `rate.test.ts` values follow; every Idea follows; the catalog test shows which Idea needs a stronger design.
A test that holds more than the rating changes nothing.

## Limits
Not covered: impact or dynamic loads, loads off the load case, wet cardboard, flute direction, crushed or torn reused board, glue failure (glued stiffeners are assumed to hold), two-way plate action and composite action of glued ribs (both ignored, so ratings err low). A design that relies on any of these needs a new decision.
