// Onde ficam os compradores liberados pela Hotmart.
// - Com Upstash (UPSTASH_REDIS_REST_URL/TOKEN): obrigatório na Vercel, porque lá não dá para gravar arquivos.
// - Sem Upstash, em servidor próprio: arquivo JSON em LUNA_DATA_DIR (padrão ./data).
// Guardamos só o hash do e-mail + situação + datas. Nome e e-mail em texto puro nunca ficam no servidor.
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import path from "node:path";

const UP_URL = process.env.UPSTASH_REDIS_REST_URL, UP_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const DIR = process.env.LUNA_DATA_DIR || path.join(process.cwd(), "data");
const FILE = path.join(DIR, "compradores.json");

export const storeKind = () => (UP_URL && UP_TOKEN ? "upstash" : process.env.VERCEL ? "none" : "file");

async function up(cmds) {
  const r = await fetch(`${UP_URL}/pipeline`, { method: "POST", headers: { authorization: `Bearer ${UP_TOKEN}`, "content-type": "application/json" }, body: JSON.stringify(cmds), signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error("upstash " + r.status);
  return r.json();
}

let fileCache = null, writing = Promise.resolve();
async function loadFile() {
  if (fileCache) return fileCache;
  try { fileCache = JSON.parse(await readFile(FILE, "utf8")); } catch { fileCache = {}; }
  return fileCache;
}
async function saveFile() {
  await mkdir(DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await writeFile(tmp, JSON.stringify(fileCache), { mode: 0o600 });
  await rename(tmp, FILE); // gravação atômica: nunca deixa o arquivo pela metade
}

export async function getBuyer(hash) {
  const kind = storeKind();
  if (kind === "upstash") { const [r] = await up([["GET", `luna:buyer:${hash}`]]); return r?.result ? JSON.parse(r.result) : null; }
  if (kind === "file") return (await loadFile())[hash] || null;
  throw Object.assign(new Error("sem armazenamento"), { code: "config" });
}

export async function setBuyer(hash, rec) {
  const kind = storeKind();
  if (kind === "upstash") { await up([["SET", `luna:buyer:${hash}`, JSON.stringify(rec)]]); return; }
  if (kind === "file") { await loadFile(); fileCache[hash] = rec; writing = writing.then(saveFile, saveFile); await writing; return; }
  throw Object.assign(new Error("sem armazenamento"), { code: "config" });
}

export async function countBuyers() {
  const kind = storeKind();
  if (kind === "file") { const all = Object.values(await loadFile()); return { active: all.filter(b => b.status === "active").length, revoked: all.filter(b => b.status !== "active").length }; }
  return null; // no Upstash a contagem fica no painel do próprio Upstash
}

export function __resetForTests() { fileCache = null; }
