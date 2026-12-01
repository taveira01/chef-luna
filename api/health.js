// GET /api/health  ·  /api/health?check=gemini → testa a conexão com a IA grátis do Google
import { health } from "../lib/luna.js";

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "anon";
  res.status(200).json(await health({ check: req.query?.check, ip }));
}