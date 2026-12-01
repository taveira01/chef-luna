// Gera códigos de acesso fortes para vender o app.
// Uso: npm run codigos -- 50            (50 códigos)
//      npm run codigos -- 10 ANA        (prefixo personalizado: LUNA-ANA-...)
// Copie a última linha para a variável LUNA_ACCESS_CODES da hospedagem (somando aos códigos que já existem).
import { randomInt } from "node:crypto";

const qtd = Math.min(5000, Math.max(1, Number(process.argv[2]) || 10));
const tag = (process.argv[3] || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
const ALFA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O, 1/I: fácil de digitar no celular
const bloco = () => Array.from({ length: 4 }, () => ALFA[randomInt(ALFA.length)]).join("");

const codigos = new Set();
while (codigos.size < qtd) codigos.add(["LUNA", tag, bloco(), bloco()].filter(Boolean).join("-"));

console.log("Códigos (um por cliente):\n");
for (const c of codigos) console.log(c);
console.log("\nPara a variável LUNA_ACCESS_CODES:\n");
console.log([...codigos].join(","));
