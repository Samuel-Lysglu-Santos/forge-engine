# 0004 - Zustand for Global State Management

**Date**: 2024-12-12
**Status**: Accepted

## Context

The VTTLayout component grew to 1000+ lines with 30+ `useState` calls. State was fragmented across:
- Local component state
- `usePersistedState` hooks
- `useHudState` hook
- Context providers (QueryClient, Tooltip, Toaster)

Need centralized state management for:
- Tokens, walls, scenes
- Camera, visual settings
- UI state (panels, modals, selection)
- Combat state (turn order, initiative)
- History (logs, dice, undo/redo)
- Layouts (saved, history)

## Decision

Adopt **Zustand** for global client state with selective persistence:

- Single store `useVTTStore` with all VTT state
- Selectors for granular subscriptions (prevents unnecessary re-renders)
- Middleware: `persist` for localStorage, `immer` for immutable updates (optional)
- Actions co-located with state
- Computed selectors for derived state
- React Query (`@tanstack/react-query`) remains for server state (AI calls, Supabase)

## Consequences

- **Positive**:
  - Eliminates prop drilling
  - Single source of truth
  - Easy testing (store is just a hook)
  - DevTools support
  - TypeScript inference works well
  - Lightweight (~1KB)

- **Negative**:
  - Learning curve for team
  - Can become "god store" if not disciplined
  - Persistence serialization issues with complex objects

- **Neutral**: Migration path from existing hooks is incremental

## References

- `src/stores/vttStore.ts`
- Zustand docs: https://zustand.docs.pmnd.rs/