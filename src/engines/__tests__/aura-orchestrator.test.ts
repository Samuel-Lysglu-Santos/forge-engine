import { describe, it, expect } from "vitest";
import { createRun, nextStep, runFlow, recover, progress } from "../aura-orchestrator";

const ok = async (id: string) => `artefato de ${id}`;

describe("AURA orchestrator", () => {
  it("starts the audiovisual flow at AURA INIT", () => {
    expect(nextStep(createRun("audiovisual"))).toBe("AURA INIT");
  });

  it("runs the 15 audiovisual steps in order, feeding each with the previous artifact", async () => {
    const seen: string[] = [];
    const run = await runFlow(createRun("audiovisual"), async (id, inputs) => {
      seen.push(`${id}<-${inputs[0]?.commandId ?? "none"}`);
      return ok(id);
    });
    expect(progress(run)).toEqual({ done: 15, total: 15 });
    expect(seen[1]).toBe("AURA BIBLE<-AURA INIT");
    expect(seen[14]).toBe("AURA RELEASE<-AURA COMPARE");
  });

  it("stops at a failure and does not run later steps", async () => {
    const run = await runFlow(createRun("audiovisual"), async (id) => {
      if (id === "AURA CHARACTER") throw new Error("falhou");
      return ok(id);
    });
    expect(run.status["AURA CHARACTER"]).toBe("failed");
    expect(run.status["AURA ENVIRONMENT"]).toBe("pending");
  });

  it("an empty result is not counted as done", async () => {
    const run = await runFlow(createRun("marca"), async () => "  ");
    expect(run.status["AURA INIT"]).toBe("failed");
  });

  it("respects the AI call budget", async () => {
    const run = await runFlow(createRun("audiovisual"), ok, { maxAiCalls: 1 });
    expect(run.aiCalls).toBe(1);
    expect(run.status["AURA CHARACTER"]).toBe("pending");
  });

  it("resumes an interrupted step after reload", () => {
    const r = createRun("marca");
    r.status["AURA INIT"] = "running";
    expect(nextStep(recover(r))).toBe("AURA INIT");
  });
});
