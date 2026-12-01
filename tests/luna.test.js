// Testes sem chamar a IA (rodam grátis): `npm test`
import { test } from "node:test";
import assert from "node:assert/strict";

process.env.LUNA_ACCESS_CODES = "CODIGO-1, CODIGO-2";
process.env.LUNA_DAILY_LIMIT = "3";
process.env.LUNA_ADMIN_TOKEN = "segredo-admin";
const L = await import("../lib/luna.js");

test("catálogo tem 300 pratos com ids sequenciais", async () => {
  const { readFileSync } = await import("node:fs");
  const list = L.parseCatalog(readFileSync(new URL("../catalogo.txt", import.meta.url), "utf8"));
  assert.equal(list.length, 300);
  assert.deepEqual(list.map(d => d.id), Array.from({ length: 300 }, (_, i) => i + 1));
  assert.equal(new Set(list.map(d => d.name)).size, 300, "nomes repetidos");
});

test("parseJSON aceita JSON puro, cercado por ``` e com texto em volta", () => {
  assert.deepEqual(L.parseJSON('{"a":1}'), { a: 1 });
  assert.deepEqual(L.parseJSON('```json\n{"a":2}\n```'), { a: 2 });
  assert.deepEqual(L.parseJSON('Claro! {"a":3} Bom apetite'), { a: 3 });
  assert.throws(() => L.parseJSON("sem json"), e => e.code === "invalid_json");
});

test("cleanRecipe limita tamanhos, corrige ações e descarta lixo", () => {
  const r = L.cleanRecipe({ nome: "X".repeat(500), ingredientes: [{ item: "Frango", quantidade: "1 kg" }, { item: "" }, "lixo"], passos: [{ titulo: "A", instrucao: "Corte", tempo_min: 99999, acao: "explodir" }, { instrucao: "" }], dicas: [1, null, "ok"] }, 4);
  assert.equal(r.nome.length, 120);
  assert.equal(r.ingredientes.length, 1);
  assert.equal(r.passos.length, 1);
  assert.equal(r.passos[0].tempo_min, 600);
  assert.equal(r.passos[0].acao, "misturar");
  assert.deepEqual(r.dicas, ["1", "ok"]);
  assert.throws(() => L.cleanRecipe({ passos: [], ingredientes: [] }, 4), e => e.code === "invalid_json");
});

test("cleanRecipe aceita os campos de chef e limita a nutrição", () => {
  const r = L.cleanRecipe({ ingredientes: [{ item: "Frango" }], passos: [{ instrucao: "Asse" }], mise_en_place: ["Pique", "", 3], erros_comuns: ["Panela fria"], toque_chef: "Sele em fogo alto", nutricao: { kcal: 99999, proteina_g: "40", carbo_g: -5, gordura_g: null } }, 4);
  assert.deepEqual(r.mise_en_place, ["Pique", "3"]);
  assert.deepEqual(r.nutricao, { kcal: 3000, proteina_g: 40, carbo_g: 0, gordura_g: 0 });
  assert.equal(L.cleanRecipe({ ingredientes: [{ item: "a" }], passos: [{ instrucao: "b" }] }, 2).nutricao, null);
});

test("pantry e adapt exigem os campos obrigatórios", async () => {
  await assert.rejects(L.handle({ kind: "pantry", items: [] }), e => e.code === "invalid_request");
  await assert.rejects(L.handle({ kind: "pantry", items: "batata" }), e => e.code === "invalid_request");
  await assert.rejects(L.handle({ kind: "adapt", id: 5, restriction: "" }), e => e.code === "invalid_request");
});

test("sem chave de IA, nada é cobrado: o servidor responde no_ai", async () => {
  assert.equal(L.aiMode(), "off");
  await assert.rejects(L.handle({ kind: "help", dish: "Pollo", question: "¿está cocido?" }), e => e.code === "no_ai");
});

test("help e swap exigem os campos obrigatórios", async () => {
  await assert.rejects(L.handle({ kind: "help", dish: "", question: "?" }), e => e.code === "invalid_request");
  await assert.rejects(L.handle({ kind: "swap", dish: "Frango", item: "" }), e => e.code === "invalid_request");
});

test("cleanPhoto e cleanChat só aceitam ids que existem", () => {
  const p = L.cleanPhoto({ id: 999, alternativas: [1, 1, "2", -5, 301, 3, 4], confianca: 150 });
  assert.equal(p.id, null);
  assert.deepEqual(p.alternativas, [1, 2, 3]);
  assert.equal(p.confianca, 100);
  const c = L.cleanChat({ resposta: "<script>x</script>", pratos: [5, 5, 0, 7.5, 12], criacao: { nome: "" } });
  assert.deepEqual(c.pratos, [5, 12]);
  assert.equal(c.criacao, null);
  assert.equal(c.resposta, "<script>x</script>"); // o app sempre mostra como texto, nunca como HTML
});

test("códigos de acesso: aceita os cadastrados, recusa o resto", () => {
  assert.equal(L.checkAccess("CODIGO-1"), true);
  assert.equal(L.checkAccess(" CODIGO-2 "), true);
  assert.equal(L.checkAccess("codigo-1"), false);
  assert.equal(L.checkAccess(""), false);
  assert.equal(L.checkAccess(undefined), false);
  assert.equal(L.checkAccess("x".repeat(500)), false);
});

test("limite por minuto", () => {
  for (let i = 0; i < 5; i++) assert.equal(L.allow("teste-ip", 5), true);
  assert.equal(L.allow("teste-ip", 5), false);
  assert.equal(L.allow("outro-ip", 5), true);
});

test("bloqueia o IP depois de muitos códigos errados", async () => {
  for (let i = 0; i < 8; i++) assert.deepEqual(await L.route({ ip: "atacante", accessCode: "chute-" + i, body: { kind: "ping" } }), [401, { code: "access" }]);
  assert.deepEqual(await L.route({ ip: "atacante", accessCode: "CODIGO-1", body: { kind: "ping" } }), [429, { code: "locked" }], "nem o código certo passa durante o bloqueio");
  assert.deepEqual(await L.route({ ip: "outra-pessoa", accessCode: "CODIGO-1", body: { kind: "ping" } }), [200, { ok: true }]);
});

test("painel de uso exige o token de admin e não expõe dados pessoais", async () => {
  assert.equal(L.checkAdmin("segredo-admin"), true);
  assert.equal(L.checkAdmin("errado"), false);
  assert.equal(L.checkAdmin(undefined), false);
  const s = await L.stats();
  assert.equal(s.accessCodes, 2);
  assert.ok(!JSON.stringify(s).includes("CODIGO-1"), "códigos não podem aparecer no painel");
});

test("route recusa sem código, valida pedidos e respeita o teto diário", async () => {
  assert.deepEqual(await L.route({ ip: "a", accessCode: "errado", body: { kind: "ping" } }), [401, { code: "access" }]);
  assert.deepEqual(await L.route({ ip: "a", accessCode: "CODIGO-1", body: { kind: "ping" } }), [200, { ok: true }]);
  assert.deepEqual(await L.route({ ip: "b", accessCode: "CODIGO-1", body: { kind: "hack" } }), [400, { code: "invalid_request" }]);
  assert.deepEqual(await L.route({ ip: "b", accessCode: "CODIGO-1", body: { kind: "photo", image: "data:image/png;base64,AAAA" } }), [400, { code: "image_rejected" }]);
  assert.deepEqual(await L.route({ ip: "b", accessCode: "CODIGO-1", body: { kind: "chat", history: [] } }), [400, { code: "invalid_request" }]);
  assert.deepEqual(await L.route({ ip: "b", accessCode: "CODIGO-1", body: { kind: "recipe" } }), [503, { code: "budget" }]);
});
