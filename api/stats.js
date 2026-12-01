// Painel de uso (Vercel): GET /api/stats com o cabeçalho "Authorization: Bearer SEU_LUNA_ADMIN_TOKEN"
import { stats, checkAdmin } from "../lib/luna.js";

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!checkAdmin(token)) return res.status(401).json({ code: "access" });
  res.status(200).json(await stats());
}
