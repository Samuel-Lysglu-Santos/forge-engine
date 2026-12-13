# Project Architecture Rules

- Keep combat arena framing DOM-based and driven by measured fighter bounds; the combat presentation is React/CSS rather than a 3D scene.- Explorable 3D maps live in a separate React Three Fiber route (/mundo) fed by per-scene layer data; the tabletop and combat arena stay canvas/DOM so the 3D view never changes their rules.
- The AURA orchestrator (src/engines/aura-orchestrator.ts) is pure and storage-agnostic: it runs flow steps sequentially, a step counts as done only when it returns a non-empty artifact, so the game never depends on AURA succeeding.
