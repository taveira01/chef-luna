// Fluxo completo da Hotmart sem internet: webhook → login → uso → reembolso → bloqueio.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const dir = mkdtempSync(path.join(tmpdir(), "luna-"));
process.env.LUNA_DATA_DIR = dir;
process.env.HOTMART_HOTTOK = "hottok-de-teste";
process.env.LUNA_SESSION_SECRET = "segredo-de-sessao-com-mais-de-32-caracteres";
delete process.env.LUNA_ACCESS_CODES;
delete process.env.UPSTASH_REDIS_REST_URL;
const L = await import("../lib/luna.js");

const hook = (event, email, hottok = "hottok-de-teste") => L.routeWebhook({ headers: { "x-hotmart-hottok": hottok }, body: { event, version: "2.0.0", data: { buyer: { email, name: "Ana" }, product: { id: 123 } } } });
const cookieOf = (h) => h["set-cookie"].split(";")[0];

test("webhook com hottok errado é recusado", async () => {
  assert.equal((await hook("PURCHASE_APPROVED", "ana@ejemplo.com", "errado"))[0], 401);
});

test("quem não comprou não entra", async () => {
  const [s, p] = await L.routeLogin({ ip: "1", body: { name: "Bea", email: "bea@ejemplo.com" } });
  assert.equal(s, 401); assert.equal(p.code, "not_buyer");
});

test("compra aprovada libera o login, e o cookie dá acesso à IA", async () => {
  assert.equal((await hook("PURCHASE_APPROVED", "Ana@Ejemplo.com"))[1].action, "granted");
  const [s, p, h] = await L.routeLogin({ ip: "2", body: { name: "Ana", email: "  ana@ejemplo.com " } });
  assert.equal(s, 200); assert.ok(p.ok);
  assert.match(h["set-cookie"], /HttpOnly; Secure; SameSite=Strict/);
  assert.deepEqual(await L.route({ ip: "2", cookie: cookieOf(h), body: { kind: "ping" } }), [200, { ok: true }]);
  assert.deepEqual(await L.route({ ip: "2", cookie: "luna_session=falsificado.abc", body: { kind: "ping" } }), [401, { code: "access", login: true }]);
});

test("entrar só com o e-mail (sem nome) funciona", async () => {
  const [s, , h] = await L.routeLogin({ ip: "9", body: { email: "ana@ejemplo.com" } });
  assert.equal(s, 200); assert.ok(h["set-cookie"]);
  assert.equal((await L.routeLogin({ ip: "9", body: { email: "invalido" } }))[1].code, "invalid_login");
});

test("o arquivo de compradores não guarda e-mail nem nome", () => {
  const raw = readFileSync(path.join(dir, "compradores.json"), "utf8");
  assert.ok(!/ana|ejemplo|Ana/i.test(raw), raw);
});

test("reembolso corta o acesso na hora, inclusive de sessão já aberta", async () => {
  const [, , h] = await L.routeLogin({ ip: "3", body: { name: "Ana", email: "ana@ejemplo.com" } });
  assert.equal((await hook("PURCHASE_REFUNDED", "ana@ejemplo.com"))[1].action, "revoked");
  assert.equal((await L.route({ ip: "3", cookie: cookieOf(h), body: { kind: "ping" } }))[0], 401);
  const [s, p] = await L.routeLogin({ ip: "3", body: { name: "Ana", email: "ana@ejemplo.com" } });
  assert.equal(s, 401); assert.equal(p.code, "revoked");
});

test("evento desconhecido e e-mail inválido são ignorados com 200 (a Hotmart não reenvia)", async () => {
  assert.equal((await hook("CLUB_FIRST_ACCESS", "x@y.com"))[0], 200);
  assert.equal((await hook("PURCHASE_APPROVED", "sem-arroba"))[1].ignored, "sem e-mail");
});

test("muitas tentativas de login erradas bloqueiam o IP", async () => {
  for (let i = 0; i < 8; i++) await L.routeLogin({ ip: "robo", body: { name: "x", email: `x${i}@y.com` } });
  assert.equal((await L.routeLogin({ ip: "robo", body: { name: "Ana", email: "ana@ejemplo.com" } }))[1].code, "locked");
});
