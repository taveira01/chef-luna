// Entrega pela Hotmart: webhook libera/corta o comprador; login por nome + e-mail cria uma sessão em cookie seguro.
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { getBuyer, setBuyer } from "./store.js";

const HOTTOK = process.env.HOTMART_HOTTOK || "";
const SECRET = process.env.LUNA_SESSION_SECRET || "";
const PRODUCTS = (process.env.HOTMART_PRODUCT_IDS || "").split(",").map(s => s.trim()).filter(Boolean);
const SESSION_DAYS = Number(process.env.LUNA_SESSION_DAYS || 30);

export const hotmartOn = () => Boolean(HOTTOK);
const sha = (s) => createHash("sha256").update(s).digest();
const eq = (a, b) => { const x = sha(String(a)), y = sha(String(b)); return timingSafeEqual(x, y); };

export const normEmail = (e) => String(e || "").trim().toLowerCase();
export const validEmail = (e) => e.length <= 254 && /^[^\s@<>()"]+@[^\s@<>()"]+\.[a-z]{2,}$/i.test(e);
// HMAC com o segredo da sessão: sem o segredo, ninguém consegue saber de quem é um registro.
export const emailHash = (e) => createHmac("sha256", SECRET || "luna").update("buyer:" + normEmail(e)).digest("hex");

/* ---------- eventos da Hotmart ---------- */
const GRANT = new Set(["PURCHASE_APPROVED", "PURCHASE_COMPLETE"]);
const REVOKE = new Set(["PURCHASE_REFUNDED", "PURCHASE_CHARGEBACK", "PURCHASE_CANCELED", "PURCHASE_PROTEST", "SUBSCRIPTION_CANCELLATION", "PURCHASE_EXPIRED"]);

export async function handleWebhook(headers, body) {
  if (!hotmartOn()) return [503, { code: "config" }];
  const tok = headers["x-hotmart-hottok"] || body?.hottok || "";
  if (!tok || !eq(tok, HOTTOK)) return [401, { code: "access" }];
  const event = String(body?.event || "").toUpperCase();
  const data = body?.data || {};
  const email = normEmail(data.buyer?.email || body?.email);
  const product = String(data.product?.id ?? body?.prod ?? "");
  if (!validEmail(email)) return [200, { ok: true, ignored: "sem e-mail" }]; // 200 para a Hotmart não ficar reenviando
  if (PRODUCTS.length && !PRODUCTS.includes(product)) return [200, { ok: true, ignored: "outro produto" }];
  const hash = emailHash(email), now = new Date().toISOString();
  if (GRANT.has(event)) { revokedCache.delete(hash); const prev = await getBuyer(hash); await setBuyer(hash, { status: "active", since: prev?.since || now, updated: now, event }); return [200, { ok: true, action: "granted" }]; }
  if (REVOKE.has(event)) { const prev = await getBuyer(hash); await setBuyer(hash, { status: "revoked", since: prev?.since || now, updated: now, event }); revokedCache.set(hash, Date.now()); return [200, { ok: true, action: "revoked" }]; }
  return [200, { ok: true, ignored: event || "sem evento" }];
}

/* ---------- sessão assinada (cookie HttpOnly, Secure, SameSite=Strict) ---------- */
const b64 = (s) => Buffer.from(s).toString("base64url");
const sign = (p) => createHmac("sha256", SECRET).update(p).digest("base64url");
export function makeSession(hash) {
  const payload = b64(JSON.stringify({ h: hash, x: Date.now() + SESSION_DAYS * 864e5 }));
  return `${payload}.${sign(payload)}`;
}
export function readSession(token) {
  if (!SECRET || typeof token !== "string" || token.length > 500) return null;
  const [p, s] = token.split("."); if (!p || !s) return null;
  const expect = sign(p); if (s.length !== expect.length || !timingSafeEqual(Buffer.from(s), Buffer.from(expect))) return null;
  try { const v = JSON.parse(Buffer.from(p, "base64url").toString()); return v.x > Date.now() && typeof v.h === "string" ? v : null; } catch { return null; }
}
export const COOKIE = "luna_session";
export const sessionCookie = (token) => `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`;
export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export function cookieValue(header, name = COOKIE) {
  for (const part of String(header || "").split(";")) { const [k, ...v] = part.trim().split("="); if (k === name) return v.join("="); }
  return "";
}

// confere se a compra continua ativa (com memória curta para não consultar o banco a cada pedido)
const okCache = new Map(), revokedCache = new Map();
export async function sessionValid(cookieHeader) {
  const s = readSession(cookieValue(cookieHeader)); if (!s) return false;
  if (revokedCache.has(s.h)) return false;
  const hit = okCache.get(s.h); if (hit && Date.now() - hit < 5 * 60_000) return true;
  const b = await getBuyer(s.h).catch(() => null);
  if (b?.status === "active") { okCache.set(s.h, Date.now()); if (okCache.size > 20_000) okCache.delete(okCache.keys().next().value); return true; }
  return false;
}

export async function login(body) {
  if (!hotmartOn() || !SECRET) return [503, { code: "config" }];
  const email = normEmail(body?.email), name = String(body?.name || "").trim();
  // só o e-mail é obrigatório; o nome é opcional (serve apenas para a saudação no celular)
  if (!validEmail(email) || name.length > 80) return [400, { code: "invalid_login" }];
  const b = await getBuyer(emailHash(email));
  if (b?.status !== "active") return [401, { code: b ? "revoked" : "not_buyer" }];
  return [200, { ok: true }, makeSession(emailHash(email))];
}
