import { createOpenAI } from "npm:@ai-sdk/openai";
import { Output, streamText } from "npm:ai";
import { z } from "npm:zod";
import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayResponseHeaders, getLovableAiGatewayRunId } from "../_shared/ai-gateway.ts";

import { guard } from "../_shared/guard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-lovable-aig-run-id, x-table-code",
};

const sceneSchema = z.object({
  title: z.string(),
  sceneId: z.string(),
  mood: z.string(),
  cameraDirection: z.string(),
  consistencyNotes: z.array(z.string()),
  tokens: z.array(z.object({
    sourceId: z.string(),
    name: z.string(),
    gridX: z.number(),
    gridY: z.number(),
    rotation: z.number(),
    layer: z.number(),
    role: z.enum(["hero", "enemy"]),
  })),
  walls: z.array(z.object({
    x1: z.number(),
    y1: z.number(),
    x2: z.number(),
    y2: z.number(),
    type: z.enum(["solid", "door", "window"]),
    open: z.boolean(),
  })),
  boss: z.object({
    sourceId: z.string(),
    name: z.string(),
    gridX: z.number(),
    gridY: z.number(),
    rotation: z.number(),
    layer: z.number(),
  }),
  visual: z.object({
    tilt3d: z.number(),
    fogEnabled: z.boolean(),
    camera: z.object({ x: z.number(), y: z.number(), zoom: z.number() }),
  }),
});

const systemPrompt = `Você é o Mestre de Cena do Lysglu RPG. Gere uma configuração jogável de mesa 16x12 para VTT.
Estilo fixo: dark fantasy anime, horror cósmico, iluminação cinematográfica UE5, Chama carmesim/dourada, Vida verde/dourada, Véu roxo.
Consistência extrema: aplique regra 80/20, mantenha personagens reconhecíveis, câmera clara e composição profissional.
Use apenas sourceId conhecidos quando possível: samuel, kaelen, yasmim, fred, arthur, leoni, aysha, hanna, peyton, rei-medo.
Inclua 2 a 5 heróis, 1 chefe, 3 a 8 barreiras. Não sobreponha tokens. Mantenha tudo dentro do grid: x 0-15, y 0-11.
Retorne uma cena imediatamente jogável, com linhas de visão interessantes e personagens centralizados.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ message: "Método não permitido" }, { status: 405, headers: corsHeaders });
  const blocked = await guard(req, corsHeaders, 5);
  if (blocked) return blocked;

  const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!lovableApiKey) return Response.json({ message: "Lovable AI não está configurado." }, { status: 500, headers: corsHeaders });

  try {
    const body = await req.json();
    const description = String(body?.description ?? "").trim().slice(0, 2000);
    const sceneName = String(body?.sceneName ?? "Mesa do Véu").trim().slice(0, 120);
    if (!description) return Response.json({ message: "Descreva a cena antes de gerar." }, { status: 400, headers: corsHeaders });

    const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(req));
    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: lovableApiKey,
      headers: { "Lovable-API-Key": lovableApiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: runIdFetch.fetch,
    });

    const result = streamText({
      abortSignal: AbortSignal.timeout(60_000),
      maxOutputTokens: 8000,
      model: lovable.responses("openai/gpt-6-astra"),
      output: Output.object({ schema: sceneSchema }),
      system: systemPrompt,
      prompt: `Cena atual: ${sceneName}\nDescrição do mestre: ${description}\nProduza a configuração em json estruturado.`,
      providerOptions: {
        openai: {
          forceReasoning: true,
          reasoningEffort: "low",
          reasoningSummary: "auto",
          store: false,
          include: ["reasoning.encrypted_content"],
        },
      },
    });

    const config = await result.output;
    const headers = getLovableAiGatewayResponseHeaders(undefined, corsHeaders);
    const runId = await runIdFetch.waitForRunId();
    if (runId) headers.set("X-Lovable-AIG-Run-ID", runId);
    return Response.json({ config }, { headers });
  } catch (error) {
    console.error(error);
    const message = "Falha ao gerar a cena.";
    return Response.json({ message }, { status: 500, headers: corsHeaders });
  }
});
