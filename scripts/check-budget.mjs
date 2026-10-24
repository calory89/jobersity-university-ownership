// Presupuesto de JavaScript: el JS de entrada comprimido no debe pasar de 150 KB.
import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
const DIST = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "dist");
const html = await fs.readFile(path.join(DIST, "es.html"), "utf8").catch(() => fs.readFile(path.join(DIST, "index.html"), "utf8"));
const srcs = [...html.matchAll(/<script[^>]+src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
let total = 0;
for (const s of srcs) total += zlib.gzipSync(await fs.readFile(path.join(DIST, s))).length;
const kb = Math.round(total / 1024);
console.log(`check-budget: JS de entrada ${kb} KB comprimido (máx. 150 KB)`);
if (kb > 150 && process.argv.includes("--strict")) process.exit(1);
