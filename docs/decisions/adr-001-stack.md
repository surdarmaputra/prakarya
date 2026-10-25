# ADR-001: Stack — TanStack Start + R3F on WebGL2
Status: accepted
Triggers: stack, framework, react, tanstack, three, r3f, drei, renderer, webgl, webgpu, tailwind, state, zustand, gesture, vite, package

Rule: TanStack Start (React, Vite, TypeScript strict) · three + @react-three/fiber v9 + @react-three/drei · default WebGLRenderer · zustand for UI state · zod for search params · Tailwind + Radix primitives + vaul bottom sheet · @use-gesture/react · maath/easing · vitest for unit tests.

Why: Start gives file routes, typed search params and build-time prerender in one tool. Scenes are a few dozen boxes, so WebGPU adds no speed but narrows browser reach.

Rejected: WebGPURenderer (no gain at this scene size), plain Vite + Router (no built-in prerender for per-Idea meta), Babylon.js (heavier, no React-native model)

Reversible: no
