# 0003 - AURA Orchestrator Design

**Date**: 2024-12-12
**Status**: Accepted

## Context

The AURA (AI-driven Unified Rendering Architecture) system needs to execute a pipeline of commands for creative content generation. Requirements:
- Pure, storage-agnostic logic
- Sequential execution with dependency graph
- AI call budget management
- Resume capability after interruption
- Artifact-based step completion

## Decision

Implement AURA Orchestrator as a pure TypeScript module (`src/engines/aura-orchestrator.ts`):

- **State**: Plain JSON object (`AuraRunState`) persisted by caller
- **Flows**: Predefined command sequences (audiovisual, marca, etc.)
- **Dependencies**: Each step depends on previous step's artifact
- **Execution**: `runFlow` runs one step at a time, calls executor function
- **AI Budget**: `maxAiCalls` limits expensive model calls
- **Recovery**: `recover()` resets "running" steps to "pending" on reload
- **Artifacts**: Step only "done" when executor returns non-empty content

Commands marked as AI vs local via `AI_COMMANDS` set.

## Consequences

- **Positive**:
  - Testable pure functions
  - Storage backend agnostic (localStorage, Supabase, etc.)
  - Resumable after page reload/crash
  - Cost control via AI call budget
  - Clear separation: orchestrator vs executor (AI calls)

- **Negative**:
  - No parallel execution (sequential by design)
  - Caller must handle persistence

- **Neutral**: Game never depends on AURA succeeding (optional enhancement)

## References

- Project Architecture Rules (AGENTS.md)
- `src/engines/aura-commands.ts` for command definitions