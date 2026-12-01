// Núcleo da Chef Luna: valida o pedido, chama o Claude e devolve JSON já higienizado.
// A chave da API fica só no servidor (ANTHROPIC_API_KEY); o navegador nunca a vê.
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { timingSafeEqual, createHash } from "node:crypto";
import * as P from "./prompts.js";
import { hotmartOn, sessionValid, cookieValue, login, handleWebhook, sessionCookie, clearCookie } from "./hotmart.js";
import { storeKind, countBuyers } from "./store.js";

/* ---------- login e webhook da Hotmart (com o mesmo bloqueio contra tentativa e erro) ---------- */
export async function routeLogin({ ip, body }) {
  if (isLocked(ip)) return [429, { code: "locked" }];
  if (!allow(`login|${ip}`, 10)) return [429, { code: "rate_limited" }];
  try {
    const [status, payload, token] = await login(body);
    if (status === 401 || status === 400) registerFailure(ip);
    return [status, payload, token ? { "set-cookie": sessionCookie(token) } : {}];
  } catch (e) { console.error("[luna] login:", e.message); return [503, { code: "config" }, {}]; }
}
export const routeLogout = () => [200, { ok: true }, { "set-cookie": clearCookie() }];
export async function routeWebhook({ headers, body }) {
  try { const r = await handleWebhook(headers, body); log({ kind: "hotmart", status: r[0], action: r[1].action || r[1].ignored || r[1].code }); return r; }
  catch (e) { console.error("[luna] webhook:", e.message); return [500, { code: "upstream_error" }]; } // 500 faz a Hotmart tentar de novo
}

const here = path.dirname(fileURLToPath(import.meta.url));
// Padrão: o modelo mais barato (decisão do dono: custo mais baixo possível). Para mais qualidade, LUNA_MODEL=claude-opus-5-5.
const MODEL = process.env.LUNA_MODEL || "claude-haiku-5-5";
const HAS_FALLBACK = !/haiku/i.test(MODEL); // Haiku não tem fallback automático de recusa no servidor

let _client;
const client = () => (_client ??= new Anthropic({ timeout: 90_000, maxRetries: 1 }));

/* ---------- catálogo ---------- */
export function parseCatalog(txt) {
  const out = []; let cat = "br";
  for (const line of txt.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (line.startsWith("#")) { cat = line.slice(1).split("|")[0]; continue; }
    const [name, , , keys = ""] = line.split(";");
    out.push({ id: out.length + 1, name, keys, cat });
  }
  return out;
}
const DISHES = parseCatalog(readFileSync(path.join(here, "..", "catalogo.txt"), "utf8"));
const CATALOG = DISHES.map(d => `${d.id}|${d.name}|${d.keys}`).join("\n");
const SYSTEM_WITH_CATALOG = [{ type: "text", text: `${P.LUNA}\n\n${P.CATALOG_TITLE}\n${CATALOG}`, cache_control: { type: "ephemeral" } }];
const SYSTEM_PLAIN = [{ type: "text", text: P.LUNA }];

/* ---------- erros com código estável para o app ---------- */
export class LunaError extends Error { constructor(code, status = 400, msg = code) { super(msg); this.code = code; this.status = status; } }

/* ---------- leitura tolerante do JSON da IA ---------- */
export function parseJSON(text) {
  const t = String(text || "").trim();
  try { return JSON.parse(t); } catch {}
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/); if (fence) { try { return JSON.parse(fence[1]); } catch {} }
  const a = t.search(/[{[]/), b = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  throw new LunaError("invalid_json", 502);
}

/* ---------- higienização da saída (nunca confiar no formato vindo do modelo) ---------- */
const S = (v, max = 400) => (typeof v === "string" ? v : v == null ? "" : String(v)).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, max).trim();
const N = (v, min, max, d = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : d; };
const arr = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);
const ACOES = new Set(["cortar", "temperar", "misturar", "refogar", "fritar", "grelhar", "assar", "cozinhar", "servir"]);
const validId = (v) => { const n = Number(v); return Number.isInteger(n) && n >= 1 && n <= DISHES.length ? n : null; };

export function cleanRecipe(r, portions) {
  const passos = arr(r?.passos, 14).map(p => ({ titulo: S(p?.titulo, 80), instrucao: S(p?.instrucao, 700), tempo_min: N(p?.tempo_min, 0, 600), acao: ACOES.has(S(p?.acao, 20).toLowerCase()) ? S(p.acao, 20).toLowerCase() : "misturar" })).filter(p => p.instrucao);
  const ingredientes = arr(r?.ingredientes, 30).map(i => ({ item: S(i?.item, 120), quantidade: S(i?.quantidade, 60) })).filter(i => i.item);
  if (!passos.length || !ingredientes.length) throw new LunaError("invalid_json", 502);
  return {
    nome: S(r?.nome, 120), descricao: S(r?.descricao, 300), porcoes: portions,
    tempo_total_min: N(r?.tempo_total_min, 0, 1440), dificuldade: S(r?.dificuldade, 20),
    ingredientes, passos, dicas: arr(r?.dicas, 6).map(d => S(d, 300)).filter(Boolean),
    harmoniza: S(r?.harmoniza, 160), busca_video: S(r?.busca_video, 100),
    mise_en_place: arr(r?.mise_en_place, 8).map(x => S(x, 200)).filter(Boolean),
    erros_comuns: arr(r?.erros_comuns, 5).map(x => S(x, 240)).filter(Boolean),
    toque_chef: S(r?.toque_chef, 300),
    nutricao: r?.nutricao && typeof r.nutricao === "object" ? { kcal: N(r.nutricao.kcal, 0, 3000), proteina_g: N(r.nutricao.proteina_g, 0, 300), carbo_g: N(r.nutricao.carbo_g, 0, 500), gordura_g: N(r.nutricao.gordura_g, 0, 300) } : null,
  };
}
export function cleanPhoto(r) {
  return {
    tem_comida: r?.tem_comida !== false, tem_frango: r?.tem_frango !== false, id: validId(r?.id),
    nome_visto: S(r?.nome_visto, 120), confianca: N(r?.confianca, 0, 100),
    alternativas: [...new Set(arr(r?.alternativas, 6).map(validId).filter(Boolean))].slice(0, 3),
    o_que_vejo: S(r?.o_que_vejo, 300),
  };
}
export function cleanChat(r) {
  const c = r?.criacao && typeof r.criacao === "object" && S(r.criacao.nome, 120) ? { nome: S(r.criacao.nome, 120), descricao: S(r.criacao.descricao, 300) } : null;
  return { resposta: S(r?.resposta, 900) || P.FALLBACK_REPLY, pratos: [...new Set(arr(r?.pratos, 8).map(validId).filter(Boolean))].slice(0, 4), criacao: c };
}

/* ---------- chamada ao Claude ---------- */
/* ---------- qual IA usar (nunca paga sem você pedir) ----------
   LUNA_AI=gemini    → Google Gemini, cota gratuita (precisa de GEMINI_API_KEY). Padrão quando a chave existe.
   LUNA_AI=anthropic → Claude (pago). Só é usado se você escrever isso explicitamente.
   sem chave / off   → sem IA: o app usa as respostas prontas (grátis, sem limite). */
const AI_MODE = (() => {
  const m = String(process.env.LUNA_AI || "").toLowerCase();
  if (m === "off") return "off";
  if (m === "anthropic") return process.env.ANTHROPIC_API_KEY ? "anthropic" : "off";
  return process.env.GEMINI_API_KEY ? "gemini" : "off";
})();
export const aiMode = () => AI_MODE;
// Modelos gratuitos do Gemini, em ordem de tentativa. Se o Google renomear um, o próximo é usado sozinho.
const GEMINI_MODELS = [...new Set([process.env.GEMINI_MODEL, "gemini-2.5-flash", "gemini-flash-latest", "gemini-2.0-flash", "gemini-2.5-flash-lite"].filter(Boolean))];
let geminiWorking = null; // lembra o modelo que funcionou
const GEMINI_KEY = () => String(process.env.GEMINI_API_KEY || "").trim();

async function callGemini(model, body) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST", signal: AbortSignal.timeout(60_000),
    headers: { "content-type": "application/json", "x-goog-api-key": GEMINI_KEY() },
    body: JSON.stringify(body),
  });
  let j = null; try { j = await r.json(); } catch {}
  return { status: r.status, j, msg: String(j?.error?.message || "").slice(0, 300) };
}

// Traduz o erro do Google para um código do app e deixa o motivo no log (sem a chave).
function geminiError(status, msg) {
  const m = msg.toLowerCase();
  if (status === 429 || m.includes("quota") || m.includes("resource_exhausted")) return new LunaError("rate_limited", 429);
  if (status === 401 || status === 403 || m.includes("api key") || m.includes("permission")) return new LunaError("config", 503);
  if (status === 404 || m.includes("not found") || m.includes("is not supported")) return new LunaError("model_not_found", 502);
  if (m.includes("location") || m.includes("region")) return new LunaError("region", 503);
  return new LunaError("upstream_error", 502);
}

async function askGemini({ system, messages, maxTokens }) {
  if (!GEMINI_KEY()) throw new LunaError("no_ai", 503);
  const sys = (Array.isArray(system) ? system.map(s => s.text) : [String(system || "")]).join("\n\n");
  const contents = messages.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: (Array.isArray(m.content) ? m.content : [{ type: "text", text: m.content }]).map(b =>
      b.type === "image" ? { inline_data: { mime_type: b.source.media_type, data: b.source.data } } : { text: b.text }),
  }));
  const body = { systemInstruction: { parts: [{ text: sys }] }, contents, generationConfig: { responseMimeType: "application/json", maxOutputTokens: Math.min(maxTokens, 8192), temperature: 0.6 } };
  const order = geminiWorking ? [geminiWorking, ...GEMINI_MODELS.filter(x => x !== geminiWorking)] : GEMINI_MODELS;
  let last = null;
  for (const model of order) {
    const { status, j, msg } = await callGemini(model, body);
    if (status >= 200 && status < 300) {
      geminiWorking = model;
      const cand = j?.candidates?.[0];
      if (!cand || cand.finishReason === "SAFETY" || j?.promptFeedback?.blockReason) throw new LunaError("refused", 422);
      return parseJSON((cand.content?.parts || []).map(p => p.text || "").join(""));
    }
    last = geminiError(status, msg);
    console.error(`[luna] gemini ${model} -> ${status} ${msg}`);
    if (last.code !== "model_not_found") throw last; // só troca de modelo quando o nome não existe
  }
  throw last || new LunaError("upstream_error", 502);
}

// Teste de conexão usado por /api/health?check=gemini (protegido pela senha do painel).
export async function geminiCheck() {
  if (AI_MODE !== "gemini") return { ok: false, ai: AI_MODE, motivo: GEMINI_KEY() ? "LUNA_AI está como off ou anthropic." : "GEMINI_API_KEY não está cadastrada (ou o deploy não foi refeito depois de cadastrar)." };
  const results = [];
  for (const model of GEMINI_MODELS) {
    const { status, msg } = await callGemini(model, { contents: [{ role: "user", parts: [{ text: "Responde solo: ok" }] }], generationConfig: { maxOutputTokens: 5 } });
    results.push({ model, status, msg: msg || undefined });
    if (status >= 200 && status < 300) { geminiWorking = model; return { ok: true, ai: "gemini", modelo: model, tentativas: results }; }
    if (geminiError(status, msg).code !== "model_not_found") break;
  }
  const r = results[results.length - 1];
  const dica = { config: "A chave foi recusada: confira se copiou inteira, sem espaços, em aistudio.google.com.", rate_limited: "A cota grátis acabou por hoje (ou por minuto). Tente mais tarde.", region: "O Google não oferece a cota grátis na região do servidor. Na Vercel, mude a região das funções (Settings > Functions > Region) para os EUA (iad1).", model_not_found: "Nenhum dos modelos conhecidos existe nesta chave. Defina GEMINI_MODEL com um modelo listado no AI Studio.", upstream_error: "Erro do Google. Veja a mensagem abaixo." }[geminiError(r.status, r.msg || "").code];
  return { ok: false, ai: "gemini", motivo: dica, tentativas: results };
}
async function ask(args) {
  if (AI_MODE === "off") throw new LunaError("no_ai", 503);
  if (AI_MODE === "gemini") { const t0 = Date.now(); try { return await askGemini(args); } finally { STATS.aiCalls++; STATS.aiMs += Date.now() - t0; } }
  return askClaude(args);
}

async function askClaude({ system, messages, effort, maxTokens }) {
  const t0 = Date.now();
  let res;
  try {
    res = await client().beta.messages.create({
      model: MODEL, max_tokens: maxTokens, output_config: { effort },
      ...(HAS_FALLBACK ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" } : {}),
      system, messages,
    });
  } finally { STATS.aiCalls++; STATS.aiMs += Date.now() - t0; }
  if (res.stop_reason === "refusal") throw new LunaError("refused", 422);
  const text = res.content.filter(b => b.type === "text").map(b => b.text).join("");
  if (res.stop_reason === "max_tokens" && !text.includes("}")) throw new LunaError("invalid_json", 502);
  return parseJSON(text);
}

/* ---------- cache de receitas (economiza créditos: a mesma receita não é paga duas vezes) ---------- */
const recipeCache = new Map(); const CACHE_MAX = Number(process.env.LUNA_CACHE_SIZE || 600);
const cacheGet = (k) => { const v = recipeCache.get(k); if (v) { recipeCache.delete(k); recipeCache.set(k, v); } return v; };
const cacheSet = (k, v) => { recipeCache.set(k, v); if (recipeCache.size > CACHE_MAX) recipeCache.delete(recipeCache.keys().next().value); };

/* ---------- entrada ---------- */
const str = (v, max) => S(v, max);
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
const IMG = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;
const MAGIC = { "image/jpeg": "/9j/", "image/png": "iVBORw0KGgo", "image/webp": "UklGR" };

export async function handle(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new LunaError("invalid_request");
  const kind = body.kind;

  if (kind === "recipe") {
    const portions = [2, 4, 6, 8].includes(Number(body.portions)) ? Number(body.portions) : 4;
    const id = validId(body.id);
    const dish = id ? DISHES[id - 1] : null;
    const name = dish ? dish.name : str(body.name, 100);
    if (!name) throw new LunaError("invalid_request");
    const keys = dish ? dish.keys : str(body.keys, 160);
    const desc = dish ? "" : str(body.desc, 240);
    const key = `${name}|${desc}|${portions}`;
    if (!body.fresh) { const hit = cacheGet(key); if (hit) { STATS.cacheHits++; return hit; } }
    const r = cleanRecipe(await ask({ system: SYSTEM_PLAIN, effort: "medium", maxTokens: 6000, messages: [{ role: "user", content: P.recipePrompt({ name, keys, desc, portions }) }] }), portions);
    cacheSet(key, r); return r;
  }

  if (kind === "photo") {
    const m = IMG.exec(String(body.image || ""));
    if (!m || m[2].length > 6_000_000 || !m[2].startsWith(MAGIC[m[1]])) throw new LunaError("image_rejected");
    return cleanPhoto(await ask({ system: SYSTEM_WITH_CATALOG, effort: "medium", maxTokens: 2000, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } }, { type: "text", text: P.PHOTO_TASK }] }] }));
  }

  if (kind === "pantry") {
    const items = [...new Set(arr(body.items, 25).map(x => str(x, 40)).filter(Boolean))];
    if (!items.length) throw new LunaError("invalid_request");
    const key = `pantry|${items.map(norm).sort().join(",")}`;
    const hit = cacheGet(key); if (hit) { STATS.cacheHits++; return hit; }
    const r = await ask({ system: SYSTEM_WITH_CATALOG, effort: "low", maxTokens: 1500, messages: [{ role: "user", content: P.PANTRY_TASK(items) }] });
    const seen = new Set();
    const pratos = arr(r?.pratos, 8).map(p => ({ id: validId(p?.id), usa: arr(p?.usa, 10).map(x => S(x, 40)).filter(Boolean), falta: arr(p?.falta, 10).map(x => S(x, 40)).filter(Boolean) }))
      .filter(p => p.id && !seen.has(p.id) && seen.add(p.id)).slice(0, 5);
    const c = r?.criacao && S(r.criacao.nome, 120) ? { nome: S(r.criacao.nome, 120), descricao: S(r.criacao.descricao, 300) } : null;
    const out = { pratos, criacao: pratos.length ? c : (c || { nome: P.FALLBACK_CREATION, descricao: items.join(", ") }) };
    cacheSet(key, out); return out;
  }

  if (kind === "adapt") {
    const id = validId(body.id), dish = id ? DISHES[id - 1] : null;
    const name = dish ? dish.name : str(body.name, 100);
    const restriction = str(body.restriction, 120);
    if (!name || !restriction) throw new LunaError("invalid_request");
    const key = `adapt|${norm(name)}|${norm(restriction)}`;
    const hit = cacheGet(key); if (hit) { STATS.cacheHits++; return hit; }
    const r = await ask({ system: SYSTEM_PLAIN, effort: "medium", maxTokens: 6000, messages: [{ role: "user", content: P.ADAPT_TASK({ name, keys: dish ? dish.keys : "", restriction }) }] });
    let out;
    if (r?.possivel === false) {
      out = { possivel: false, motivo: S(r.motivo, 300), alternativas: [...new Set(arr(r.alternativas, 6).map(validId).filter(Boolean))].slice(0, 3) };
    } else {
      out = { possivel: true, ...cleanRecipe(r, 4), trocas: arr(r?.trocas, 10).map(t => ({ de: S(t?.de, 80), para: S(t?.para, 80) })).filter(t => t.de && t.para), alergia: r?.alergia === true };
    }
    cacheSet(key, out); return out;
  }

  if (kind === "help") {
    const dish = str(body.dish, 120), step = str(body.step, 500), question = str(body.question, 300);
    if (!dish || !question) throw new LunaError("invalid_request");
    const r = await ask({ system: SYSTEM_PLAIN, effort: "low", maxTokens: 800, messages: [{ role: "user", content: P.HELP_TASK({ dish, step, question }) }] });
    return { resposta: S(r?.resposta, 600) || P.FALLBACK_REPLY };
  }

  if (kind === "swap") {
    const dish = str(body.dish, 120), item = str(body.item, 120), qty = str(body.qty, 60);
    if (!dish || !item) throw new LunaError("invalid_request");
    const key = `swap|${norm(dish)}|${norm(item)}|${qty}`;
    const hit = cacheGet(key); if (hit) { STATS.cacheHits++; return hit; }
    const r = await ask({ system: SYSTEM_PLAIN, effort: "low", maxTokens: 900, messages: [{ role: "user", content: P.SWAP_TASK({ dish, item, qty }) }] });
    const out = { opcoes: arr(r?.opcoes, 3).map(o => ({ item: S(o?.item, 100), quantidade: S(o?.quantidade, 60), observacao: S(o?.observacao, 200) })).filter(o => o.item) };
    cacheSet(key, out); return out;
  }

  if (kind === "chat") {
    const messages = [];
    for (const m of arr(body.history, 10)) {
      if (m?.role === "user") { const c = str(m.content, 500); if (c) messages.push({ role: "user", content: c }); }
      else if (m?.role === "luna") messages.push({ role: "assistant", content: JSON.stringify(cleanChat(m)) });
    }
    while (messages.length && messages[0].role !== "user") messages.shift();
    // junta turnos seguidos do mesmo papel (a API exige alternância)
    const merged = messages.reduce((a, m) => { const last = a.at(-1); if (last && last.role === m.role) last.content += "\n" + m.content; else a.push({ ...m }); return a; }, []);
    if (!merged.length || merged.at(-1).role !== "user") throw new LunaError("invalid_request");
    merged[0] = { role: "user", content: `${P.CHAT_RULES}\n\n${P.MESSAGE_LABEL}: ${merged[0].content}` };
    return cleanChat(await ask({ system: SYSTEM_WITH_CATALOG, effort: "low", maxTokens: 1500, messages: merged }));
  }

  throw new LunaError("invalid_request");
}

/* ---------- códigos de acesso (opcional): só quem comprou usa ---------- */
const CODES = (process.env.LUNA_ACCESS_CODES || "").split(",").map(s => s.trim()).filter(Boolean).map(c => createHash("sha256").update(c).digest());
export const accessRequired = () => CODES.length > 0;
export function checkAccess(code) {
  if (!CODES.length) return true;
  if (typeof code !== "string" || !code || code.length > 100) return false;
  const h = createHash("sha256").update(code.trim()).digest();
  return CODES.some(c => timingSafeEqual(c, h));
}

/* ---------- bloqueio contra tentativa e erro de códigos (força bruta / bots) ---------- */
const FAIL_MAX = Number(process.env.LUNA_FAIL_MAX || 8), FAIL_WINDOW = 15 * 60_000;
const fails = new Map();
export function registerFailure(ip) {
  const now = Date.now(), list = (fails.get(ip) || []).filter(t => now - t < FAIL_WINDOW);
  list.push(now); fails.set(ip, list);
  if (fails.size > 50_000) fails.delete(fails.keys().next().value); // não deixa a memória crescer sem limite
}
export function isLocked(ip) {
  const list = (fails.get(ip) || []).filter(t => Date.now() - t < FAIL_WINDOW);
  if (!list.length) fails.delete(ip); else fails.set(ip, list);
  return list.length >= FAIL_MAX;
}

/* ---------- limites de uso ---------- */
const hits = new Map(); let lastSweep = Date.now();
export function allow(key, perMinute = Number(process.env.LUNA_RATE || 12)) {
  const now = Date.now();
  if (now - lastSweep > 300_000) { for (const [k, v] of hits) if (!v.some(t => now - t < 60_000)) hits.delete(k); lastSweep = now; }
  const list = (hits.get(key) || []).filter(t => now - t < 60_000);
  if (list.length >= perMinute) { hits.set(key, list); return false; }
  list.push(now); hits.set(key, list); return true;
}
// Teto diário de chamadas à IA neste servidor: trava de segurança para os créditos.
let day = new Date().toISOString().slice(0, 10), used = 0;
export function withinDailyBudget() {
  const max = Number(process.env.LUNA_DAILY_LIMIT || 2000); const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; used = 0; }
  if (used >= max) return false; used++; return true;
}

/* ---------- limite global opcional (Upstash Redis): vale para todas as instâncias na Vercel ---------- */
const UP_URL = process.env.UPSTASH_REDIS_REST_URL, UP_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
export const globalLimiterOn = () => Boolean(UP_URL && UP_TOKEN);
async function upCount(key, ttlSec) {
  const r = await fetch(`${UP_URL}/pipeline`, {
    method: "POST", headers: { authorization: `Bearer ${UP_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify([["INCR", key], ["EXPIRE", key, String(ttlSec), "NX"]]), signal: AbortSignal.timeout(3000),
  });
  if (!r.ok) throw new Error("upstash " + r.status);
  const [first] = await r.json(); return Number(first?.result);
}
const hashKey = (s) => createHash("sha256").update(s).digest("hex").slice(0, 24); // nunca guarda IP nem código em texto puro
async function globalAllow(who) {
  try {
    const minute = Math.floor(Date.now() / 60_000), today = new Date().toISOString().slice(0, 10);
    const [perMin, perDay] = await Promise.all([upCount(`luna:m:${hashKey(who)}:${minute}`, 70), upCount(`luna:d:${today}`, 90_000)]);
    if (perMin > Number(process.env.LUNA_RATE || 12)) return "rate_limited";
    if (perDay > Number(process.env.LUNA_DAILY_LIMIT || 2000)) return "budget";
    return null;
  } catch (e) { console.error("[luna] limitador global indisponível, usando o local:", e.message); return undefined; }
}

export function errorPayload(e) {
  if (e instanceof LunaError) return [e.status, { code: e.code }];
  if (e instanceof Anthropic.RateLimitError) return [429, { code: "rate_limited" }];
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return [503, { code: "config" }];
  if (e instanceof Anthropic.BadRequestError) return [502, { code: "upstream_error" }];
  if (e instanceof Anthropic.APIConnectionError || e instanceof Anthropic.APIError) return [502, { code: "upstream_error" }];
  return [500, { code: "upstream_error" }];
}

/* ---------- um único ponto de entrada para servidor próprio e Vercel ---------- */
/* ---------- métricas (só números, nada pessoal) e log estruturado ---------- */
const STATS = { since: new Date().toISOString(), requests: {}, errors: {}, cacheHits: 0, aiMs: 0, aiCalls: 0 };
export async function stats() {
  return { ...STATS, ai: AI_MODE, hotmart: hotmartOn(), buyerStore: storeKind(), buyers: await countBuyers().catch(() => null), avgAiSeconds: STATS.aiCalls ? +(STATS.aiMs / STATS.aiCalls / 1000).toFixed(1) : 0, cachedRecipes: recipeCache.size, model: MODEL, accessCodes: CODES.length, globalLimiter: globalLimiterOn() };
}
const ADMIN = process.env.LUNA_ADMIN_TOKEN ? createHash("sha256").update(process.env.LUNA_ADMIN_TOKEN).digest() : null;
export function checkAdmin(token) {
  if (!ADMIN || typeof token !== "string" || token.length > 200) return false;
  return timingSafeEqual(ADMIN, createHash("sha256").update(token).digest());
}
const log = (o) => console.log(JSON.stringify({ t: new Date().toISOString(), ...o }));

export async function route(req) {
  const t = Date.now(), rid = Math.random().toString(36).slice(2, 10), kind = typeof req.body?.kind === "string" ? req.body.kind.slice(0, 12) : "?";
  const [status, payload] = await routeInner(req);
  STATS.requests[kind] = (STATS.requests[kind] || 0) + 1;
  if (status >= 400) STATS.errors[payload.code] = (STATS.errors[payload.code] || 0) + 1;
  if (kind !== "ping") log({ rid, kind, status, code: status >= 400 ? payload.code : undefined, ms: Date.now() - t });
  return [status, payload];
}

async function routeInner({ ip, accessCode, cookie, body }) {
  let who = `${ip}|${accessCode || ""}`;
  if (accessRequired() || hotmartOn()) {
    if (isLocked(ip)) return [429, { code: "locked" }];
    const codeOk = accessRequired() && accessCode ? checkAccess(accessCode) : false;
    const sessOk = !codeOk && hotmartOn() ? await sessionValid(cookie) : false;
    if (!codeOk && !sessOk) { if (accessCode) registerFailure(ip); return [401, hotmartOn() ? { code: "access", login: true } : { code: "access" }]; }
    if (sessOk) who = `${ip}|s:${cookieValue(cookie).slice(0, 24)}`;
  }
  if (body?.kind === "ping") return [200, { ok: true }];
  const g = globalLimiterOn() ? await globalAllow(who) : undefined;
  if (g === "rate_limited") return [429, { code: "rate_limited" }];
  if (g === "budget") return [503, { code: "budget" }];
  if (g === undefined) { // sem Upstash (ou fora do ar): limites em memória
    if (!allow(who)) return [429, { code: "rate_limited" }];
    if (!withinDailyBudget()) return [503, { code: "budget" }];
  }
  try { return [200, await handle(body)]; }
  catch (e) { if (!(e instanceof LunaError)) console.error("[luna]", e?.status || "", e?.message || e); return errorPayload(e); }
}

/* ---------- saúde do servidor e teste da IA grátis ---------- */
export async function health({ check, ip }) {
  const base = { ok: true, ai: AI_MODE, receitas: DISHES.length };
  if (check !== "gemini") return base;
  if (!allow(`health|${ip}`, 3)) return { ...base, gemini: { ok: false, motivo: "Muitos testes seguidos. Espere 1 minuto." } };
  try { return { ...base, gemini: await geminiCheck() }; }
  catch (e) { return { ...base, gemini: { ok: false, motivo: "Não consegui falar com o Google: " + String(e?.message || e).slice(0, 120) } }; }
}