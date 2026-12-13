# 0005 - React Query for Server State

**Date**: 2024-12-12
**Status**: Accepted

## Context

The app calls Supabase Edge Functions for AI generation:
- `generate-vtt-scene` - creates playable 16x12 tabletop scenes
- `narrate-turn` - cinematic narration of combat turns
- `mcp` - Model Context Protocol endpoint

Currently called directly with `fetch` in components. Need:
- Loading/error states
- Caching to avoid duplicate AI calls
- Retry logic with exponential backoff
- Request deduplication
- Background refetching

## Decision

Use **@tanstack/react-query (React Query v5)** for server state management:

- `QueryClient` configured with sensible defaults (5min stale, 30min cache)
- Query keys factory for consistent invalidation
- Mutations for AI generation calls
- Error boundaries for failed requests
- DevTools for debugging

Zustand remains for client state (UI, tokens, camera). React Query only for async server interactions.

## Consequences

- **Positive**:
  - Eliminates manual loading/error state boilerplate
  - Automatic caching prevents duplicate AI calls (cost savings)
  - Retry with backoff handles transient failures
  - Request deduplication for concurrent same-query calls
  - DevTools timeline for debugging

- **Negative**:
  - Additional dependency (~14KB)
  - Learning curve for query invalidation patterns

- **Neutral**: Clear separation: Zustand = client state, React Query = server state

## References

- `src/lib/queryClient.ts`
- React Query docs: https://tanstack.com/query/latest