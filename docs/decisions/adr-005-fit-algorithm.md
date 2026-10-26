# ADR-005: Fit = shrink Params, then split oversize Parts with overlap Joint
Status: accepted; the overlap `Joint` is named `Splice` and sheet checks use cut size since [ADR-007](adr-007-part-joints.md)
Triggers: fit, stock, sheet, min, max, split, joint, splice, too large, resize, clamp, badge

Rule: `fit(idea, params, stock)` is pure. (1) Clamp each Param to its min/max. (2) Part fits if its two largest dims fit maxSheet in either orientation. (3) While any Part doesn't fit, shrink largest offending Param by 10 mm, not below its min. (4) Still oversize → split along longest dim into equal pieces each ≤ maxSheet, adding a 50 mm overlap Joint per seam. (5) Pieces > minSheet get `needsLargeSheet`. Status: fits | fits-with-joints | too-large (a piece still exceeds maxSheet's short side).

Why: predictable, testable rules a Visitor can reason about; user-chosen Params win until Stock forces change.

Rejected: 2D bin-packing optimizer (opaque, slow, v1 doesn't know sheet count), scale whole Idea uniformly (breaks fixed dims like book depth)

Reversible: yes
