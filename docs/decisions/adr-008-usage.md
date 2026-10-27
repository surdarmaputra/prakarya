# ADR-008: Usage simulation as per-Idea data and a pure scripted timeline
Status: proposed
Triggers: usage, simulation, item, opening, lid, animation, playback, physics

Rule: Each Idea file exports a pure `usage(p, t)` next to `parts(p, t)`. It returns the Idea's Openings (Parts that move together to open it, as a list of mm offsets in the model frame, played forward to open and backward to close) and its Items (boxes and cylinders with a size, a resting pose in the assembled model and one of four token colours). A pure `usagePose(usage, ms, reducedMotion)` in `src/viewer/usage.ts` turns the time since the press into Opening offsets and Item poses with a fixed script: open, put in, hold, throw out, close. The viewer only applies that pose. One unit test checks for every Idea that each Item rests on a Part's top face and overlaps nothing.

Why: the owner wants Visitors to see how a finished Idea is used. The positions depend on the Params, so they belong with `parts()` in the Idea file and come from the same numbers (ADR-003). A scripted timeline is deterministic, unit-testable without WebGL, adds no dependency and keeps `frameloop="demand"` idle outside playback. Plain boxes and cylinders keep the no-model-files rule and read clearly at canvas size.

Rejected: a physics engine such as Rapier (a large dependency, non-deterministic results, and physics is OUT in PRODUCT.md), GLB or textured Items (OUT by BUILDER.md), keyframes written as absolute positions per Idea (they would not follow the Params), a hinge rotation in Opening (no Idea has a hinged lid; add it by amending this ADR when one does), Items placed by the viewer from free space in the model (hidden geometry search in UI code, untestable placement)

Consequences: `Usage` and `Item` join the entities; every new Idea must ship a `usage()` that passes the Usage test; the Canvas gets one flat material per Item colour next to the cardboard and Joint materials. "Fold animations" in the OUT list means folding flat cardboard and stays out.

Reversible: yes (the `usage` field and the playback can be removed without touching Fit, the Parts or the URL)
