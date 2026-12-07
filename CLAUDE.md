# Vidya — notes for Claude

Read [docs/PLAN.md](docs/PLAN.md) for architecture and roadmap, and
[docs/ADDING_AN_ACTIVITY.md](docs/ADDING_AN_ACTIVITY.md) before adding an activity.

- Audience: one young child on a touch Chromebook; parent manages content.
- Stack: Vite + React + TypeScript PWA, Canvas 2D + Pointer Events, IndexedDB. No backend.
- Activities live in `src/apps/<id>/` and register in `src/apps/registry.ts`; shared code
  goes in `src/kit/`.
- Kid mode must work offline and make no network calls. Only the parent zone may fetch
  (image search: Wikimedia Commons, Openverse).
- Touch targets ≥ 64 px, playable without reading, Home button always visible.
- One activity per branch/PR; `main` must always build and install.
