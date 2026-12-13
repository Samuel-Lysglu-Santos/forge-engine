const hits = new Map<string, number[]>();

/** Barreira best-effort (memória por instância). NÃO substitui login. */
export async function guard(req: Request, cors: Record<string, string>, max = 10): Promise<Response | null> {
  const deny = (message: string, status: number) => Response.json({ message }, { status, headers: cors });
  const allowed = Deno.env.get("ALLOWED_ORIGINS")?.split(",").map((s) => s.trim());
  if (allowed && !allowed.includes(req.headers.get("origin") ?? "")) return deny("Origem não permitida.", 403);
  if ((await req.clone().arrayBuffer()).byteLength > 32_000) return deny("Requisição grande demais.", 413);
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "?";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= max) return deny("Muitas requisições, aguarde um momento.", 429);
  hits.set(ip, [...recent, now]); // tentativa errada também conta
  const code = Deno.env.get("TABLE_CODE");
  if (code && req.headers.get("x-table-code") !== encodeURIComponent(code)) return deny("Código da mesa inválido.", 401);
  if (hits.size > 5000) hits.clear();
  return null;
}
