# Bilingual

## Scope
Prakarya serves Indonesian at the unprefixed URLs and English under `/en`, with the same pages and Idea slugs in both ([ADR-010](../decisions/adr-010-bilingual.md)). P11-01 adds the routes, the header `ID | EN` switch and the shared i18n contract; later items translate the Idea page, viewer, Stock and shell copy. The URL alone decides the language: no redirect, no storage, no i18n library.

## URL table
| Language | Home | Idea |
| --- | --- | --- |
| Indonesian (default) | `/` | `/ideas/<slug>` |
| English | `/en` | `/en/ideas/<slug>` |

The switch sits in the header before the Stock form, links the same page both ways, marks the current locale with `aria-current="true"` and, after hydration only, keeps the current search params. Prerendered hrefs carry no query.

## Glossary rule
- Shared UI terms live in one localized glossary: `JOINT_METHOD_LABELS` and `JOINT_TERMS` in `src/ideas/joints.ts` are `Localized` maps. Use one English label per term everywhere: "Tab and slot", "Cross slot", "Glue", "Tie", "Layers", "Overlap splice", with the English definition alongside.
- Idea text lives by slug in `src/ideas/en/index.ts` and is applied by `localizeIdea`; a missing slug or key keeps the Indonesian text and every id, size, placement and feature unchanged.
- Measurements and identifiers never translate; `formatKg` follows the locale for its decimal mark and "less than 0.5 kg". Slugs stay in Indonesian on both languages' URLs.
