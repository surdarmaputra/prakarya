# Fit

## Scope
Pure `fit(idea, params, stock)` per ADR-005 returning Fit: resolved Params, final Parts (split pieces included), Splices, FitStatus. P5 bases every sheet check on cut size ([joints](joints.md) task 3).

## Not
UI, bin-packing / sheet count, grain or flute direction, box L×W×H input

## Tasks
1. Create `src/fit/fit.ts` using the types `Stock`, `Fit`, `FitPiece`, `Splice`, `FitStatus` from `src/fit/types.ts`; Part orientation check uses its two largest dims vs maxSheet in either orientation.
   ✓ unit: Part [600, 10, 300] fits maxSheet [800, 600]
   ✓ unit: Part [10, 300, 700] fits maxSheet [600, 800] (rotated)
2. Implement shrink: clamp Params to min/max; while a Part doesn't fit, reduce the largest offending Param by 10 mm, never below min. An offending Param is one whose 10 mm decrease (found by re-running `parts()`) shrinks an oversize dimension of a non-fitting Part — its largest dim when > sheet long side, or its second-largest when > sheet short side. "Largest" = highest current value, ties → first in `params` order.
   ✓ unit: meja-buku defaults + maxSheet [500, 400] → width resolved ≤ 500, status ≠ too-large
   ✓ unit: user Params already fitting are returned unchanged
3. Implement split: Part still oversize at Param mins → split along longest dim into the smallest n of near-equal integer pieces that fit maxSheet; each seam adds 50 mm total overlap (pieces sum to length + 50 × (n−1)) and one Splice.
   ✓ unit: meja-buku + maxSheet [300, 300] → width shrinks to 400, top split into 2 pieces of 225 with 1 Splice, back also split into 2, status fits-with-splices
   ✓ unit: piece sizes are integers and sum (minus overlaps) equals original length
4. Status + badges: too-large when any piece's short dim still exceeds maxSheet short side; mark `needsLargeSheet` on pieces not fitting minSheet.
   ✓ unit: maxSheet [200, 100] for meja-buku → too-large
   ✓ unit: defaults + minSheet [300, 200] → top needsLargeSheet true
   ✓ unit: defaults + minSheet [700, 400] → every piece needsLargeSheet false
   ✓ `fit()` has no imports from React, three, or browser APIs
