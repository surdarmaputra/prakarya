# ADR-003: Ideas are TypeScript data; geometry generated, no model files
Status: accepted; mesh rule amended by [ADR-007](adr-007-part-joints.md)
Triggers: idea, part, model, geometry, mesh, glb, gltf, blender, asset, data, params, catalog, new idea

Rule: Each Idea is one file `src/ideas/<slug>.ts` exporting `{ slug, name, pitch, loadRatingKg, params, parts(p, t), steps }`. `parts()` is pure and returns Parts with integer-mm `size` and assembled/exploded transforms. Meshes are `BoxGeometry` from `size` (scene unit 1 = 1 mm, root scaled 0.001). Never load GLB/GLTF or image textures for Parts.

Why: one source drives mesh, measurements, explode, Fit and meta; dimensions can't drift from the model.

Rejected: Blender-authored GLB per Idea (can't resize to Stock, measurements duplicated by hand), CMS/JSON fetched at runtime (needs a server or extra request)

Reversible: no
