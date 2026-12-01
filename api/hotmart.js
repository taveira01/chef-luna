// Vercel: POST /api/hotmart — webhook da Hotmart (cadastre esta URL no painel da Hotmart)
import { routeWebhook } from "../lib/luna.js";

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ code: "invalid_request" });
  let body = req.body; if (typeof body === "string") { try { body = JSON.parse(body); } catch { return res.status(400).json({ code: "invalid_request" }); } }
  const [status, payload] = await routeWebhook({ headers: req.headers, body });
  res.status(status).json(payload);
}
