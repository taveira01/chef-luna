// Vercel: POST /api/logout → apaga o cookie de sessão
import { routeLogout } from "../lib/luna.js";

export default function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ code: "invalid_request" });
  const [status, payload, headers] = routeLogout();
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).json(payload);
}
