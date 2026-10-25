# ADR-002: Static prerender per Idea, 3D client-only, no runtime server
Status: accepted
Triggers: deploy, hosting, ssr, prerender, seo, meta, og, open graph, crawler, server function, api, backend, ClientOnly, canvas

Rule: Build outputs static HTML for `/` and every `/ideas/$slug` with full `head()` meta. Never use server functions or server routes. Render the 3D Canvas only on the client (`<ClientOnly>` + lazy import); prerendered HTML holds title, pitch, Parts table and meta. Deploy to any static host with a 404 → shell rewrite.

Why: link unfurlers don't run JS; a bare SPA shell gives every shared link the same preview.

Rejected: SPA shell only (one generic preview), SSR on serverless (needs runtime server, cost, cold starts)

Reversible: no
