import { supabase } from "@/integrations/supabase/client";

const KEY = "lysglu:table-code";
const read = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };

/** Chama uma função de IA; pede o código da mesa se o servidor exigir. */
export async function invokeAI(name: string, body: Record<string, unknown>) {
  const call = (code: string) =>
    supabase.functions.invoke(name, { body, headers: code ? { "x-table-code": encodeURIComponent(code) } : undefined });
  let res = await call(read());
  let ctx = (res.error as { context?: Response } | null)?.context;
  if (ctx?.status === 401) {
    const code = window.prompt("Código da mesa:")?.trim();
    if (code) {
      res = await call(code);
      ctx = (res.error as { context?: Response } | null)?.context;
      if (!res.error) try { localStorage.setItem(KEY, code); } catch { /* sem storage */ }
    }
  }
  let message: string | undefined;
  if (res.error) message = (await ctx?.clone().json().catch(() => null))?.message ?? res.error.message;
  return { data: res.data, message };
}
