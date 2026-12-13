import { createOpenAI } from "npm:@ai-sdk/openai";
import { streamText } from "npm:ai";
import { z } from "npm:zod";
import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayResponseHeaders, getLovableAiGatewayRunId } from "../_shared/ai-gateway.ts";

import { guard } from "../_shared/guard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-lovable-aig-run-id, x-table-code",
};

const Fighter = z.object({
  name: z.string().max(80),
  side: z.enum(["hero", "enemy"]),
  hp: z.number(),
  maxHp: z.number(),
  weakness: z.string().max(40).optional().nullable(),
  staggered: z.boolean().optional(),
  title: z.string().max(120).optional().nullable(),
  bio: z.string().max(600).optional().nullable(),
});

const Body = z.object({
  actions: z.string().trim().min(1).max(2000),
  sceneName: z.string().max(120).optional(),
  round: z.number().optional(),
  actorName: z.string().max(80).optional().nullable(),
  lastAction: z.string().max(300).optional().nullable(),
  fighters: z.array(Fighter).max(20),
});

const systemPrompt = `Você é o narrador cinematográfico do Lysglu RPG (dark fantasy anime, horror cósmico, iluminação UE5).
Temas: Chama (carmesim/dourado), Vida (verde/dourado), Véu (roxo). O Rei do Medo é o antagonista supremo.
Narre em português, 2 a 4 parágrafos curtos (máx. 180 palavras), em presente, com linguagem de câmera (plano, close, travelling).
Seja fiel ao estado da arena: não mate quem está vivo nem cure quem está caído, respeite HP, fraquezas e atordoamento.
Mantenha cada personagem reconhecível e consistente com seu título e história (Bíblia do Universo): o jeito de falar e lutar deve refletir quem ele é.
Não invente números de dano. Termine com uma frase de tensão para o próximo turno.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ message: "Método não permitido" }, { status: 405, headers: corsHeaders });
  const blocked = await guard(req, corsHeaders, 10);
  if (blocked) return blocked;
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return Response.json({ message: "Lovable AI não está configurado." }, { status: 500, headers: corsHeaders });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Descreva as ações do turno." }, { status: 400, headers: corsHeaders });
  const b = parsed.data;

  const arena = b.fighters.map((f) =>
    `- ${f.name}${f.title ? ` — ${f.title}` : ""} (${f.side === "hero" ? "herói" : "inimigo"}) HP ${f.hp}/${f.maxHp}${f.hp <= 0 ? " CAÍDO" : ""}${f.weakness ? ` fraqueza ${f.weakness}` : ""}${f.staggered ? " ATORDOADO" : ""}${f.bio ? `\n  História: ${f.bio}` : ""}`
  ).join("\n");

  try {
    const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(req));
    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: runIdFetch.fetch,
    });
    const result = streamText({
      abortSignal: AbortSignal.timeout(60_000),
      maxOutputTokens: 8000,
      model: lovable.responses("openai/gpt-6-astra"),
      system: systemPrompt,
      prompt: `Cena: ${b.sceneName ?? "Encontro"} · Rodada ${b.round ?? 1}\nTurno de: ${b.actorName ?? "?"}\nÚltima ação registrada: ${b.lastAction ?? "nenhuma"}\nEstado da arena:\n${arena}\n\nAções descritas pelo mestre:\n${b.actions}`,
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
    const text = await result.text;
    const headers = getLovableAiGatewayResponseHeaders(undefined, corsHeaders);
    const runId = await runIdFetch.waitForRunId();
    if (runId) headers.set("X-Lovable-AIG-Run-ID", runId);
    if (!text.trim()) return Response.json({ message: "O modelo não retornou narração." }, { status: 502, headers });
    return Response.json({ narration: text.trim() }, { headers });
  } catch (error) {
    const status = (error as { statusCode?: number })?.statusCode;
    const message = status === 402 ? "Créditos de IA esgotados." : status === 429 ? "Muitas requisições, aguarde um momento." : "Falha ao narrar.";
    return Response.json({ message }, { status: status && status >= 400 ? status : 500, headers: corsHeaders });
  }
});
