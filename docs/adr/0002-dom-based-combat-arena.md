# 0002 - DOM-Based Combat Arena

**Date**: 2024-12-12
**Status**: Accepted

## Context

The combat arena needs to display tokens, handle movement, targeting, and turn-based mechanics. We considered:
1. Full 3D scene with React Three Fiber
2. Canvas 2D rendering
3. DOM-based with CSS transforms

## Decision

Use **DOM-based combat arena** driven by measured fighter bounds. The combat presentation is React/CSS rather than a 3D scene.

- Token positions calculated from grid coordinates (16x12)
- CSS transforms for smooth movement/rotation
- Framer Motion for animations
- React state for all combat logic

The 3D exploration view (`/mundo`) remains a separate React Three Fiber route fed by per-scene layer data.

## Consequences

- **Positive**: 
  - Better accessibility (screen readers, keyboard nav)
  - Easier debugging (DOM inspector)
  - Lower GPU requirements
  - Simpler hit testing for targeting
  - CSS animations are performant

- **Negative**:
  - Limited 3D effects in combat
  - Z-ordering requires explicit layer management

- **Neutral**: Separation of concerns between tabletop (2D) and exploration (3D)

## References

- Project Architecture Rules (AGENTS.md)