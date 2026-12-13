import { expect, test } from "vitest";
import { guard } from "../../supabase/functions/_shared/guard";

declare global { var Deno: { env: { get(k: string): string | undefined } } }
const env: Record<string, string> = { TABLE_CODE: "véu" };
globalThis.Deno = { env: { get: (k) => env[k] } };
const req = (ip: string, code = "", body = "{}") =>
  new Request("http://x", { method: "POST", body, headers: { "cf-connecting-ip": ip, "x-table-code": encodeURIComponent(code) } });

test("código, tamanho e limite", async () => {
  expect((await guard(req("a"), {}))?.status).toBe(401);
  expect(await guard(req("b", "véu"), {})).toBeNull();
  expect((await guard(req("c", "véu", "x".repeat(40_000)), {}))?.status).toBe(413);
  for (let i = 0; i < 2; i++) await guard(req("d"), {}, 2);
  expect((await guard(req("d", "véu"), {}, 2))?.status).toBe(429);
});
