// Função para hospedar na Vercel: POST /api/luna
import { route } from "../lib/luna.js";

export const config = { maxDuration: 90 };

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ code: "invalid_request" });
  if (!String(req.headers["content-type"] || "").startsWith("application/json")) return res.status(415).json({ code: "invalid_request" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { return res.status(400).json({ code: "invalid_request" }); } }
  // Na Vercel, x-forwarded-for é preenchido pela própria plataforma.
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "anon";
  const [status, payload] = await route({ ip, accessCode: req.headers["x-luna-key"], cookie: req.headers.cookie, body });
  res.status(status).json(payload);
}
