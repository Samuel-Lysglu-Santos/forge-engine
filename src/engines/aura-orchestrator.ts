// AURA Orchestrator — runs AURA commands as a dependency graph.
// Pure & storage-agnostic: state is a plain JSON object the caller persists.
import { auraCommands, auraFlows as rawFlows } from "./aura-commands";
const auraFlows = rawFlows as Record<string, readonly string[]>;

export type AuraStatus = "pending" | "running" | "done" | "failed";
export type AuraMode = "local" | "ai";

export interface AuraArtifact { commandId: string; content: string; producedAt: number }
export interface AuraRunState {
  flow: string;
  status: Record<string, AuraStatus>;
  artifacts: Record<string, AuraArtifact>;
  errors: Record<string, string>;
  aiCalls: number;
}

/** Commands that need a model call; everything else runs locally. */
export const AI_COMMANDS = new Set([
  "AURA BIBLE", "AURA CHARACTER", "AURA ENVIRONMENT", "AURA STORYBOARD", "AURA SHOTLIST",
  "AURA SHOT", "AURA VIDEO", "AURA TEXT", "AURA REFINE", "AURA VARIATIONS",
]);
export const modeOf = (id: string): AuraMode => (AI_COMMANDS.has(id) ? "ai" : "local");

/** In a flow, each command depends on the one before it. */
export function dependenciesOf(flow: string, id: string): string[] {
  const steps = auraFlows[flow] ?? [];
  const i = steps.indexOf(id);
  return i > 0 ? [steps[i - 1]] : [];
}

export function createRun(flow: string): AuraRunState {
  const steps = auraFlows[flow];
  if (!steps) throw new Error(`Fluxo AURA desconhecido: ${flow}`);
  return { flow, status: Object.fromEntries(steps.map((s) => [s, "pending"])), artifacts: {}, errors: {}, aiCalls: 0 };
}

/** Next command whose dependencies all produced an artifact. Null if blocked or finished. */
export function nextStep(run: AuraRunState): string | null {
  for (const id of auraFlows[run.flow]) {
    const st = run.status[id];
    if (st === "done" || st === "running") continue;
    const ready = dependenciesOf(run.flow, id).every((d) => run.status[d] === "done" && run.artifacts[d]);
    return ready ? id : null;
  }
  return null;
}

/** Interrupted runs (running on reload) go back to pending so they can resume. */
export function recover(run: AuraRunState): AuraRunState {
  const status = { ...run.status };
  for (const k of Object.keys(status)) if (status[k] === "running") status[k] = "pending";
  return { ...run, status };
}

export type AuraExecutor = (id: string, inputs: AuraArtifact[]) => Promise<string>;

export interface RunOptions { maxAiCalls?: number; onUpdate?: (run: AuraRunState) => void }

/** Executes one step at a time (no concurrency), respecting the AI call budget. */
export async function runFlow(start: AuraRunState, exec: AuraExecutor, opts: RunOptions = {}): Promise<AuraRunState> {
  let run = recover(start);
  const budget = opts.maxAiCalls ?? Infinity;
  for (;;) {
    const id = nextStep(run);
    if (!id) return run;
    if (modeOf(id) === "ai" && run.aiCalls >= budget) {
      run = { ...run, errors: { ...run.errors, [id]: "Limite de chamadas de IA atingido" } };
      opts.onUpdate?.(run);
      return run;
    }
    run = { ...run, status: { ...run.status, [id]: "running" } };
    opts.onUpdate?.(run);
    const inputs = dependenciesOf(run.flow, id).map((d) => run.artifacts[d]);
    try {
      const content = await exec(id, inputs);
      if (!content?.trim()) throw new Error("Comando não produziu artefato");
      run = {
        ...run,
        status: { ...run.status, [id]: "done" },
        artifacts: { ...run.artifacts, [id]: { commandId: id, content, producedAt: Date.now() } },
        aiCalls: run.aiCalls + (modeOf(id) === "ai" ? 1 : 0),
      };
      const { [id]: _, ...rest } = run.errors; run = { ...run, errors: rest };
    } catch (e) {
      run = {
        ...run,
        status: { ...run.status, [id]: "failed" },
        errors: { ...run.errors, [id]: e instanceof Error ? e.message : String(e) },
        aiCalls: run.aiCalls + (modeOf(id) === "ai" ? 1 : 0),
      };
      opts.onUpdate?.(run);
      return run;
    }
    opts.onUpdate?.(run);
  }
}

export function progress(run: AuraRunState) {
  const all = auraFlows[run.flow];
  const done = all.filter((s) => run.status[s] === "done").length;
  return { done, total: all.length };
}

export const knownCommand = (id: string) => auraCommands.some((c) => c.id === id);
