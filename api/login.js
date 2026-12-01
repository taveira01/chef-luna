// Vercel: POST /api/login  { name, email }  → cookie de sessão
import { routeLogin } from "../lib/luna.js";

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST" || !String(req.headers["content-type"] || "").startsWith("application/json")) return res.status(405).json({ code: "invalid_request" });
  let body = req.body; if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "anon";
  const [status, payload, headers] = await routeLogin({ ip, body });
  for (const [k, v] of Object.entries(headers || {})) res.setHeader(k, v);
  res.status(status).json(payload);
}
