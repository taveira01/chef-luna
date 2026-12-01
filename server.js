// Servidor da Chef Luna: entrega o app (public/) e responde em /api/*.
// Uso: defina as variáveis do .env.example e rode `npm start`. Abre em http://localhost:3000
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { route, stats, checkAdmin, routeLogin, routeLogout, routeWebhook, health } from "./lib/luna.js";
import { SECURITY_HEADERS } from "./lib/headers.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(here, "public");
const PORT = Number(process.env.PORT || 3000);
const TRUST_PROXY = process.env.TRUST_PROXY === "1"; // ligue só atrás de um proxy confiável (Render, Railway, Nginx)
const MAX_BODY = 8_500_000;
const TYPES = { ".html": "text/html; charset=utf-8", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".js": "text/javascript; charset=utf-8", ".txt": "text/plain; charset=utf-8" };

const base = (res, status, type, extra = {}) => res.writeHead(status, { ...SECURITY_HEADERS, "content-type": type, ...extra });
const json = (res, status, obj, extra = {}) => { base(res, status, "application/json; charset=utf-8", { "cache-control": "no-store", ...extra }); res.end(JSON.stringify(obj)); };
const clientIp = (req) => (TRUST_PROXY && String(req.headers["x-forwarded-for"] || "").split(",")[0].trim()) || req.socket.remoteAddress || "?";
async function readJson(req, res, max = MAX_BODY) {
  if (!String(req.headers["content-type"] || "").startsWith("application/json")) { json(res, 415, { code: "invalid_request" }); return null; }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > max) { json(res, 413, { code: "image_rejected" }); req.destroy(); return null; } chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { json(res, 400, { code: "invalid_request" }); return null; }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (TRUST_PROXY && req.headers["x-forwarded-proto"] === "http") {
      const host = String(req.headers.host || "").replace(/[^a-zA-Z0-9.:-]/g, "");
      res.writeHead(308, { location: `https://${host}${url.pathname}${url.search}` }); return res.end();
    }
    if (url.pathname.startsWith("/api/") && req.method === "POST") {
      if (url.pathname === "/api/luna") { const body = await readJson(req, res); if (!body) return; const [s, p] = await route({ ip: clientIp(req), accessCode: req.headers["x-luna-key"], cookie: req.headers.cookie, body }); return json(res, s, p); }
      if (url.pathname === "/api/login") { const body = await readJson(req, res, 4000); if (!body) return; const [s, p, h] = await routeLogin({ ip: clientIp(req), body }); return json(res, s, p, h); }
      if (url.pathname === "/api/logout") { const [s, p, h] = routeLogout(); return json(res, s, p, h); }
      if (url.pathname === "/api/hotmart") { const body = await readJson(req, res, 200_000); if (!body) return; const [s, p] = await routeWebhook({ headers: req.headers, body }); return json(res, s, p); }
    }
    if (url.pathname === "/api/health") return json(res, 200, await health({ check: url.searchParams.get("check"), ip: clientIp(req) }));
    if (url.pathname === "/api/stats") {
      const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
      return checkAdmin(token) ? json(res, 200, await stats()) : json(res, 401, { code: "access" });
    }
    if (url.pathname.startsWith("/api/")) return json(res, 405, { code: "invalid_request" });
    if (req.method !== "GET" && req.method !== "HEAD") { base(res, 405, "text/plain"); return res.end(); }
    const rel = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname).replace(/^\/+/, "");
    const file = path.resolve(PUBLIC, rel);
    if (path.relative(PUBLIC, file).startsWith("..") || path.isAbsolute(path.relative(PUBLIC, file))) { base(res, 403, "text/plain"); return res.end(); }
    const data = await readFile(file).catch(() => null);
    if (!data) { base(res, 404, "text/plain; charset=utf-8"); return res.end("No encontrado"); }
    const ext = path.extname(file);
    base(res, 200, TYPES[ext] || "application/octet-stream", { "cache-control": ext === ".html" || rel === "sw.js" ? "no-cache" : "public, max-age=86400" });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch (e) { console.error(e); if (!res.headersSent) json(res, 500, { code: "upstream_error" }); else res.end(); }
});
server.requestTimeout = 120_000;
server.headersTimeout = 15_000;
server.listen(PORT, () => {
  console.log(`Chef Luna rodando em http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) console.warn("Atenção: ANTHROPIC_API_KEY não está definida. A IA não vai responder.");
  if (process.env.HOTMART_HOTTOK && !process.env.LUNA_SESSION_SECRET) console.warn("Atenção: HOTMART_HOTTOK definido sem LUNA_SESSION_SECRET. O login não vai funcionar.");
  if (!process.env.LUNA_ACCESS_CODES && !process.env.HOTMART_HOTTOK) console.warn("Aviso: sem códigos e sem Hotmart. Qualquer pessoa com o link pode usar (e gastar seus créditos).");
});
const stop = () => server.close(() => process.exit(0));
process.on("SIGTERM", stop); process.on("SIGINT", stop);
