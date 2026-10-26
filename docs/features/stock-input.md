# Stock input

## Scope
Visitor enters minSheet, maxSheet (w×h mm) and thickness; saved to localStorage; the Idea page shows Fit status and fitted Parts table.

## Not
Param sliders, URL params, box L×W×H input, multiple sheet list, accounts or sync

## Tasks
1. Create zustand store `useStock` persisted to localStorage key `prakarya.stock.v1`, default minSheet [300, 200], maxSheet [800, 600], thickness 5; wrap storage access in try/catch, fall back to defaults.
   ✓ reload keeps edited values
   ✓ private-mode / blocked storage → page renders with defaults, no console error
2. Build Stock form (Radix popover on desktop, vaul sheet < 768 px): numeric inputs, integers only, min ≤ max per axis enforced, thickness 2–15.
   ✓ entering maxSheet width < minSheet width shows inline error and does not save
   [human] form usable one-handed on 375 px
3. On Idea page compute `fit(idea, idea defaults, stock)` client-side; replace prerendered Parts table with fitted values after hydration; show FitStatus badge (Pas / Pas dengan sambungan tumpang / Terlalu besar), Splice count, and "perlu kardus besar" badge per piece.
   ✓ given maxSheet [500, 400] when page loads then table shows top width ≤ 500
   ✓ prerendered HTML (no JS) still shows default-size table
