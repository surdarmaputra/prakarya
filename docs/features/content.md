# Content: the five v1 Ideas

## Scope
The catalog holds the five v1 Ideas: meja buku (live), rak buku, kotak dokumen, kotak snack and kotak perkakas. Each new Idea is one data file per ADR-003 and [ADR-007](../decisions/adr-007-part-joints.md), with its Joints per [joints](joints.md), and it works with every existing feature (Fit on cut size, Param sliders, explode, Step mode with Joints, cut list, "Cara merakit", OG image, sitemap, no-WebGL drawing) without feature code changes. New Ideas ship as drafts. The dev server shows them so the owner can build them, while the home list, prerender, OG images and sitemap leave them out until the owner has built and load-tested each one.

## Not
New entities or Idea fields, rotated placements, `slot-lock` or `tie` Joints (the geometry test does not check them yet), holes other than slots, curved or folded Parts, per-Idea UI or feature code, a draft badge or draft list in the UI, changes to `fit()` or the viewer, publishing an Idea (owner gate, see Publishing)

## Shared rules for every Idea
- Axes as in meja-buku: x = width (`w`), y = up, z = depth (`d`, front is +z). Origin at the floor centre; the lowest assembled face sits at y = 0. `t` = thickness. Every `rot` is `[0, 0, 0]`.
- `pos` and feature `at` are piece centres in mm and may be fractional. Sizes are `Math.round`ed integers, like `meja-buku.ts`.
- `2t` in a size means two layers glued face to face (joints → Terms, Layers).
- `parts()` returns the same Parts in the same order for every Param value. Fit compares Parts by index.
- Exploded = assembled `pos` + the listed offset. The Part with id `base` keeps its assembled transform. Every other piece moves ≥ 150 mm.
- Every Joint is `tab-slot`: cardboard locks it. Glue appears only as advice in a Joint text. Joints are listed in the order given. A Joint's Step is the later Step of its two Parts (joints → Geometry rules).
- Step and Joint texts give no measurement. Numbers on the page come only from Fit and the cut list (PRODUCT constraints).
- Param keys are `w`, `d`, `h` in every Idea; labels are per Idea.
- A new Idea also needs `src/ideas/en/<slug>.ts`.
- `loadRatingKg` was the design target. P9 replaces it with `targetKg`, `loadCase` and a computed rating ([structure](structure.md), ADR-009); the values in the tasks below became each Idea's `targetKg`.
- Each Idea task (2–5) imports `EXPLODE_MM`, `SIGNS`, `transform`, `tab` and `slot` from `src/ideas/build.ts` (task 1). It registers the Idea in `catalog` only, never in `PUBLISHED`, and passes `catalog.test.ts` and `joints.test.ts` unchanged.
- Formulas below use `ih` and the other names exactly as constants or locals of the Idea file. `±` means one feature or placement per sign, from `SIGNS` (−1 first).

## Tasks
1. **Draft registry.**
   - Move `EXPLODE_MM`, `SIGNS`, `transform`, `tab` and `slot` from `meja-buku.ts` into a new `src/ideas/build.ts`, unchanged, and import them in `meja-buku.ts`.
   - In `src/ideas/index.ts`, `catalog: Idea[]` lists every Idea file, and `PUBLISHED: ReadonlySet<string>` holds the slugs the owner has built and load-tested (`'meja-buku'` only). `ideas` (home list, prerender `pages`, OG images and thus the sitemap) becomes `catalog` filtered by `PUBLISHED`.
   - `getIdea(slug)` searches `catalog` when `import.meta.env.DEV` and `ideas` otherwise. Read the flag inside the function, because `vite.config.ts` imports this module in Node.
   - `src/ideas/joints.test.ts` iterates `catalog` instead of `ideas`.
   - Add `src/ideas/catalog.test.ts`. It checks every `catalog` Idea for the invariants that keep the generic features working:
     - unique slugs; every `PUBLISHED` slug is in `catalog`
     - each Param: integer `min ≤ default ≤ max`
     - ≥ 3 Steps (the JSON-LD HowTo needs them), numbered `1…n` in order, each with ≥ 1 Part and a non-empty title and text; every Part's `step` is one of them; every Joint has a non-empty text
     - for `t` ∈ {2, 5, 15} and Params at all min, all default and all max:
       - every size is a positive integer and `placements.length === qty`
       - Part ids and order are the same as at the defaults
       - assembled bodies don't overlap (touching faces allowed), and the lowest sits at y = 0
       - a tab that overlaps another Part's body lies inside a slot of that Part, and no two tabs overlap
     - at default Params:
       - every non-`base` piece explodes ≥ 150 mm, and a `base` piece doesn't move
       - no exploded body goes below y = 0
       - `fit(idea, defaults, DEFAULT_STOCK).status` is `fits`
   - `tests/dist/crawl.test.ts` and the home-link test in `tests/dist/idea-page.test.ts` take their expected slugs from `ideas` instead of the literal `meja-buku`, so publishing needs no test edit.
   - A new `tests/dist/drafts.test.ts` checks that every `catalog` Idea outside `ideas` has no `ideas/<slug>/index.html`, no `og/<slug>.png`, no sitemap `<loc>` and no link in `index.html`.
   - Register rak buku (task 2) as the first draft.

   ✓ unit: `catalog.test.ts` and `joints.test.ts` pass for meja-buku and rak-buku; `getIdea('rak-buku')` returns rak buku under vitest (DEV)
   ✓ build: no `ideas/rak-buku/index.html`, `og/rak-buku.png` or sitemap entry; meja-buku output unchanged
   ✓ dev server: `/ideas/rak-buku` renders with sliders, explode, Step mode with Joint pictures, and the cut list; `/` lists only Meja Buku
2. **Rak buku**, `src/ideas/rak-buku.ts` + `rak-buku.test.ts` (pattern: `meja-buku.ts` + `meja-buku.test.ts`). Two laminated sides stand on the floor. The back and three laminated shelves lock into closed slots in both sides; the bottom and top shelves sit `INSET_MM` in from the side ends.
   - name `Rak Buku` · pitch `Rak tiga papan dari kardus bekas untuk buku dan majalah.` · `loadRatingKg` 6
   - params `w` Lebar 400–800 (600) · `d` Kedalaman 200–300 (250) · `h` Tinggi 500–900 (700)
   - Constants: `INSET_MM = 20`, `TAB_MM = 40`.
   - Locals: `iw = w − 4t`, `yb = Math.round(h / 4)`, `bz = −(d/2 − INSET_MM − t/2)`, `sd = d − INSET_MM − t`, `sz = (INSET_MM + t) / 2`, `zq = Math.round(sd / 4)`, shelf heights `ys = [INSET_MM + t, h/2, h − INSET_MM − t]`.

   | Part | size (body) | assembled pos · explode offset | features (Part-local `at`, `size`) |
   | --- | --- | --- | --- |
   | `side` Sisi ×2, Step 1 | [2t, h, d] | [±(w/2 − t), h/2, 0] · [±150, 0, 0] | 2 slots `back-side` at [0, ±yb, bz], [2t, TAB_MM, t]; then per `y` of `ys`, 2 slots `shelf-side` at [0, y − h/2, sz ± zq], [2t, 2t, TAB_MM] |
   | `back` Belakang ×1, Step 2 | [iw, h, t] | [0, h/2, bz] · [0, 0, −150] | 4 tabs `back-side` at [±(iw/2 + t), ±yb, 0] (x sign outer), [2t, TAB_MM, t] |
   | `shelf` Papan rak ×3, Step 3 | [iw, 2t, sd] | [0, y, sz] per `y` of `ys` · [0, 0, 150] | 4 tabs `shelf-side` at [±(iw/2 + t), 0, ±zq] (x sign outer), [2t, 2t, TAB_MM] |

   | Joint | a → b | Step | text |
   | --- | --- | --- | --- |
   | `back-side` | back → side | 2 | Masukkan keempat lidah Belakang ke celah pada kedua Sisi sampai ujungnya rata dengan sisi luar. Celah yang pas menahan Belakang tanpa lem. |
   | `shelf-side` | shelf → side | 3 | Masukkan lidah di kedua ujung tiap Papan rak ke celah pada Sisi. Celah menahan papan sehingga tidak turun saat diberi buku, tanpa lem. |

   Steps:
   1. `Siapkan sisi`: "Untuk tiap Sisi, rekatkan dua lapis kardus dengan lem dan tunggu kering. Potong bentuknya, lalu potong celah untuk Belakang dan Papan rak. Ukuran dan letaknya ada di Daftar bagian."
   2. `Pasang belakang`: "Potong Belakang lengkap dengan lidah di kedua ujungnya. Baringkan satu Sisi dengan celah menghadap ke atas, lalu tancapkan lidah Belakang ke celahnya."
   3. `Pasang papan rak`: "Rekatkan lapisan tiap Papan rak lalu potong lengkap dengan lidahnya. Tancapkan ketiga papan ke Sisi yang berbaring, tekan Sisi kedua dari atas sampai semua lidah masuk, lalu berdirikan rak."

   ✓ unit: `parts(defaults, 5)`:
     - side [10, 700, 250] at x ±295
     - back [580, 700, 5] at [0, 350, −102.5]
     - shelf [580, 10, 225] at y 25, 350, 675 and z 12.5, with tabs at [±295, 0, ±56]
   ✓ unit: the default Fit gives side cut [10, 700, 250] with 2 layers, back cut [600, 700, 5] with 1 layer, shelf cut [600, 10, 225] with 2 layers
3. **Kotak dokumen**, `src/ideas/kotak-dokumen.ts` + test. A box with a lift-off lid; at the defaults it holds A4 paper standing on its long edge.
   - The walls stand on a laminated base with tabs into closed base slots, set `INSET_MM` in from the base edges. The long walls run past the end walls by `INSET_MM`.
   - The end walls drop in from above: each has one bottom tab into the base and one tab per side into a notch in the top edge of the long walls.
   - Two lips under the lid sit just inside the long walls and keep the lid in place.
   - name `Kotak Dokumen` · pitch `Kotak bertutup dari kardus bekas untuk menyimpan kertas dan map.` · `loadRatingKg` 3
   - params `w` Panjang 340–460 (400) · `d` Lebar 120–300 (160) · `h` Tinggi 150–300 (240)
   - Constants: `INSET_MM = 20`, `TAB_MM = 40`, `LIP_MM = 20`.
   - Locals: `ih = h − 2t`, `wl = w − 2 × INSET_MM`, `wz = d/2 − INSET_MM − t/2`, `ex = w/2 − 2 × INSET_MM − t/2`, `ed = d − 2 × INSET_MM − 2t`, `ct = Math.round(ih / 2)`, `xq = Math.round(wl / 4)`, `ll = w − 4 × INSET_MM − 2t`, `lz = d/2 − INSET_MM − 3t/2`, `lq = Math.round(ll / 4)`.

   | Part | size (body) | assembled pos · explode offset | features (Part-local `at`, `size`) |
   | --- | --- | --- | --- |
   | `base` Alas ×1, Step 1 | [w, 2t, d] | [0, t, 0] · none | 4 slots `wall-base` at [±xq, 0, ±wz] (x sign outer), [TAB_MM, 2t, t]; 2 slots `end-base` at [±ex, 0, 0], [t, 2t, TAB_MM] |
   | `wall` Dinding panjang ×2, Step 2 | [wl, ih, t] | [0, 2t + ih/2, ±wz] · [0, 0, ±150] | 2 tabs `wall-base` at [±xq, −ih/2 − t, 0], [TAB_MM, 2t, t]; 2 notches `end-wall` at [±ex, ih/2 − ct/2, 0], [t, ct, t] |
   | `end` Dinding ujung ×2, Step 3 | [t, ih, ed] | [±ex, 2t + ih/2, 0] · [±150, 0, 0] | 1 tab `end-base` at [0, −ih/2 − t, 0], [t, 2t, TAB_MM]; 2 tabs `end-wall` at [0, ih/2 − ct/2, ±(ed/2 + t/2)], [t, ct, t] |
   | `lid` Tutup ×1, Step 4 | [w, t, d] | [0, h + t/2, 0] · [0, 150, 0] | 4 slots `lip-lid` at [±lq, 0, ±lz] (x sign outer), [TAB_MM, t, t] |
   | `lip` Bibir tutup ×2, Step 4 | [ll, LIP_MM, t] | [0, h − LIP_MM/2, ±lz] · [0, 150, 0] | 2 tabs `lip-lid` at [±lq, LIP_MM/2 + t/2, 0], [TAB_MM, t, t] |

   | Joint | a → b | Step | text |
   | --- | --- | --- | --- |
   | `wall-base` | wall → base | 2 | Tancapkan lidah di tepi bawah Dinding panjang ke celah Alas sampai dinding berdiri rapat. Beri setitik lem pada lidah bila kotak sering diangkat dalam keadaan penuh. |
   | `end-base` | end → base | 3 | Lidah di tepi bawah Dinding ujung masuk ke celah di tengah Alas. |
   | `end-wall` | end → wall | 3 | Lidah di kedua sisi Dinding ujung masuk ke takik di tepi atas Dinding panjang, sehingga keempat dinding saling mengunci. |
   | `lip-lid` | lip → lid | 4 | Tancapkan lidah Bibir tutup ke celah Tutup sampai rata dengan permukaan atasnya. Beri setitik lem agar bibir tidak lepas saat tutup sering dibuka. |

   Steps:
   1. `Siapkan alas`: "Rekatkan dua lapis kardus untuk Alas dan tunggu kering, lalu potong celah untuk dinding. Ukuran dan letaknya ada di Daftar bagian."
   2. `Pasang dinding panjang`: "Potong kedua Dinding panjang lengkap dengan lidah di tepi bawah dan takik di tepi atas, lalu tancapkan ke Alas."
   3. `Pasang dinding ujung`: "Turunkan tiap Dinding ujung dari atas di antara kedua Dinding panjang sampai lidahnya masuk ke takik dinding dan celah Alas."
   4. `Buat tutup`: "Pasang kedua Bibir tutup di bawah Tutup. Saat Tutup dipasang, bibirnya masuk ke dalam kotak dan menahan Tutup agar tidak bergeser."

   ✓ unit: `parts(defaults, 5)` gives base [400, 10, 160], wall [360, 230, 5], end [5, 230, 110], lid [400, 5, 160] and lip [310, 20, 5]. The space between the end walls is 310 mm, so A4 (297 mm) fits.
   ✓ unit: the default Fit gives wall cut [360, 240, 5], end cut [5, 240, 120] and lip cut [310, 25, 5]; base 2 layers, the rest 1
4. **Kotak snack**, `src/ideas/kotak-snack.ts` + test. A low tray split into three equal compartments. Base, long walls and end walls are built as in kotak dokumen, without a lid; two dividers drop in like the end walls.
   - name `Kotak Snack` · pitch `Nampan bersekat dari kardus bekas untuk camilan.` · `loadRatingKg` 1
   - params `w` Panjang 200–400 (300) · `d` Lebar 120–250 (180) · `h` Tinggi 50–120 (80)
   - Constants: `INSET_MM = 20`, `TAB_MM = 40`.
   - Locals: as kotak dokumen (`ih`, `wl`, `wz`, `ex`, `ed`, `ct`, `xq`), plus `dx = (w − 4 × INSET_MM − 4t) / 6 + t/2`.

   | Part | size (body) | assembled pos · explode offset | features (Part-local `at`, `size`) |
   | --- | --- | --- | --- |
   | `base` Alas ×1, Step 1 | [w, 2t, d] | [0, t, 0] · none | 4 slots `wall-base` at [±xq, 0, ±wz] (x sign outer), [TAB_MM, 2t, t]; 2 slots `end-base` at [±ex, 0, 0] and 2 slots `divider-base` at [±dx, 0, 0], all [t, 2t, TAB_MM] |
   | `wall` Dinding panjang ×2, Step 2 | [wl, ih, t] | [0, 2t + ih/2, ±wz] · [0, 0, ±150] | 2 tabs `wall-base` at [±xq, −ih/2 − t, 0], [TAB_MM, 2t, t]; 2 notches `end-wall` at [±ex, ih/2 − ct/2, 0] and 2 notches `divider-wall` at [±dx, ih/2 − ct/2, 0], all [t, ct, t] |
   | `end` Dinding ujung ×2, Step 2 | [t, ih, ed] | [±ex, 2t + ih/2, 0] · [±150, 0, 0] | 1 tab `end-base` at [0, −ih/2 − t, 0], [t, 2t, TAB_MM]; 2 tabs `end-wall` at [0, ih/2 − ct/2, ±(ed/2 + t/2)], [t, ct, t] |
   | `divider` Sekat ×2, Step 3 | [t, ih, ed] | [±dx, 2t + ih/2, 0] · [0, 150, 0] | 1 tab `divider-base` at [0, −ih/2 − t, 0], [t, 2t, TAB_MM]; 2 tabs `divider-wall` at [0, ih/2 − ct/2, ±(ed/2 + t/2)], [t, ct, t] |

   | Joint | a → b | Step | text |
   | --- | --- | --- | --- |
   | `wall-base` | wall → base | 2 | Tancapkan lidah di tepi bawah Dinding panjang ke celah Alas sampai dinding berdiri rapat. |
   | `end-base` | end → base | 2 | Lidah di tepi bawah Dinding ujung masuk ke celah Alas. |
   | `end-wall` | end → wall | 2 | Lidah di kedua sisi Dinding ujung masuk ke takik di tepi atas Dinding panjang, sehingga keempat dinding saling mengunci. |
   | `divider-base` | divider → base | 3 | Lidah di tepi bawah Sekat masuk ke celah Alas. |
   | `divider-wall` | divider → wall | 3 | Lidah di kedua sisi Sekat masuk ke takik Dinding panjang, sehingga Sekat ikut menahan dinding tetap tegak. |

   Steps:
   1. `Siapkan alas`: "Rekatkan dua lapis kardus untuk Alas dan tunggu kering, lalu potong celah untuk dinding dan sekat. Ukuran dan letaknya ada di Daftar bagian."
   2. `Pasang dinding`: "Tancapkan kedua Dinding panjang ke Alas, lalu turunkan kedua Dinding ujung dari atas di antara keduanya."
   3. `Pasang sekat`: "Turunkan kedua Sekat dari atas ke takik dan celahnya untuk membagi nampan menjadi tiga ruang."

   ✓ unit: `parts(defaults, 5)` gives base [300, 10, 180], wall [260, 70, 5], end and divider [5, 70, 130]. The divider x is ±35.83 (= (300 − 80 − 20) / 6 + 2.5), and the three compartments are equal.
   ✓ unit: the default Fit gives wall cut [260, 80, 5], end and divider cut [5, 80, 140]
5. **Kotak perkakas**, `src/ideas/kotak-perkakas.ts` + test. A tool caddy that is carried by its grip.
   - Two laminated end walls stand on the floor and rise `RISE_MM` above the long walls. The base, both long walls and the grip lock into closed slots in both end walls.
   - The base hangs `INSET_MM` above the floor on its tabs, so lifting by the grip pulls every tab against cardboard, not against glue.
   - name `Kotak Perkakas` · pitch `Kotak bergagang dari kardus bekas untuk membawa perkakas kecil.` · `loadRatingKg` 3
   - params `w` Panjang 300–500 (400) · `d` Lebar 150–300 (200) · `h` Tinggi dinding 80–200 (120)
   - Constants: `INSET_MM = 20`, `TAB_MM = 40`, `RISE_MM = 120`, `GRIP_MM = 40`, `GRIP_TAB_MM = 20`.
   - Locals: `eh = h + RISE_MM`, `iw = w − 4t`, `tx = iw/2 + t`, `zq = Math.round(d / 4)`, `by = INSET_MM + t`, `ih = h − INSET_MM − 2t`, `wy = INSET_MM + 2t + ih/2`, `wz = d/2 − INSET_MM − t/2`, `wt = Math.round(ih / 2)`, `gy = eh − INSET_MM − GRIP_MM/2`.

   | Part | size (body) | assembled pos · explode offset | features (Part-local `at`, `size`) |
   | --- | --- | --- | --- |
   | `end` Dinding ujung ×2, Step 1 | [2t, eh, d] | [±(w/2 − t), eh/2, 0] · [±150, 0, 0] | 2 slots `base-end` at [0, by − eh/2, ±zq], [2t, 2t, TAB_MM]; 2 slots `wall-end` at [0, wy − eh/2, ±wz], [2t, wt, t]; 1 slot `handle-end` at [0, gy − eh/2, 0], [2t, GRIP_TAB_MM, 2t] |
   | `base` Alas ×1, Step 2 | [iw, 2t, d] | [0, by, 0] · none | 4 tabs `base-end` at [±tx, 0, ±zq] (x sign outer), [2t, 2t, TAB_MM] |
   | `wall` Dinding panjang ×2, Step 3 | [iw, ih, t] | [0, wy, ±wz] · [0, 0, ±150] | 2 tabs `wall-end` at [±tx, 0, 0], [2t, wt, t] |
   | `handle` Gagang ×1, Step 4 | [iw, GRIP_MM, 2t] | [0, gy, 0] · [0, 150, 0] | 2 tabs `handle-end` at [±tx, 0, 0], [2t, GRIP_TAB_MM, 2t] |

   | Joint | a → b | Step | text |
   | --- | --- | --- | --- |
   | `base-end` | base → end | 2 | Lidah di kedua ujung Alas masuk ke celah Dinding ujung. Saat kotak diangkat, Alas tergantung pada lidah ini, jadi potong celahnya pas. |
   | `wall-end` | wall → end | 3 | Lidah di kedua ujung Dinding panjang masuk ke celah Dinding ujung dan menahan isi kotak agar tidak keluar. |
   | `handle-end` | handle → end | 4 | Lidah di kedua ujung Gagang masuk ke celah teratas Dinding ujung. Gagang menyatukan kedua Dinding ujung; beri setitik lem pada lidahnya bila kotak sering dibawa dalam keadaan penuh. |

   Steps:
   1. `Siapkan dinding ujung`: "Untuk tiap Dinding ujung, rekatkan dua lapis kardus dan tunggu kering, lalu potong celah untuk Alas, Dinding panjang dan Gagang. Ukuran dan letaknya ada di Daftar bagian."
   2. `Pasang alas`: "Rekatkan lapisan Alas lalu potong lengkap dengan lidahnya. Baringkan satu Dinding ujung dengan celah menghadap ke atas dan tancapkan lidah Alas ke celahnya."
   3. `Pasang dinding panjang`: "Tancapkan lidah kedua Dinding panjang ke celah Dinding ujung yang berbaring, tepat di atas Alas."
   4. `Pasang gagang`: "Rekatkan lapisan Gagang lalu tancapkan ke celah teratas. Tekan Dinding ujung kedua dari atas sampai semua lidah masuk, lalu berdirikan kotak."

   ✓ unit: `parts(defaults, 5)`:
     - end [10, 240, 200] at x ±195
     - base [380, 10, 200] at y 25
     - wall [380, 90, 5] at [0, 75, ±77.5]
     - handle [380, 40, 10] at y 200
     - end slots at [0, −95, ±50], [0, −45, ±77.5] and [0, 80, 0]
   ✓ unit: the default Fit gives base cut [400, 10, 200], wall cut [400, 90, 5] and handle cut [400, 40, 10]; end, base and handle 2 layers, wall 1

[human] On the dev server, each new Idea renders, fits a default kardus (badge "Pas"), and its Steps and Joint pictures read in order.

## Publishing (owner gate)
The owner cuts the Idea at default Params from the cut list and assembles it from the Steps alone, once from thin cardboard (2 mm, e.g. a delivery box) and once from standard cardboard (about 5 mm), each with the thickness set on the page so the layers match. Then they load each build with `targetKg` in its load case ([structure](structure.md) → Load cases) for a day. It passes when nothing sags visibly and no Joint opens. The owner reports on the phase parent issue the thickness, the load and whether it held, and the load that held if it was lower. The lead then makes one commit: add the slug to `PUBLISHED` and move it to the published list in `000-Overview.md`; if a build held less than its rating, the lead calibrates the board table instead ([LOAD-RATING](../LOAD-RATING.md) → Calibration). The dist tests pick up the new page, OG image and sitemap entry without edits.
