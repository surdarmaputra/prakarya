# ADR-004: Shareable state in URL, Stock in localStorage
Status: accepted
Triggers: url, search params, query, share, link, localStorage, stock, persist, state, deep link

Rule: Param values (`w`,`d`,`h`, per Idea keys), `t` (thickness) and `part` live in route search params, validated by zod with defaults; invalid → default, never error. Stock (minSheet, maxSheet, thickness default) lives in localStorage key `prakarya.stock.v1`; never in the URL. Explicit `t` in URL overrides Stock thickness. Share = copy `location.href`.

Why: a shared link must reproduce the same model; a Visitor's cardboard inventory is personal and differs per recipient.

Rejected: everything in URL (leaks one person's stock onto another's Fit), everything in localStorage (links don't reproduce)

Reversible: no
