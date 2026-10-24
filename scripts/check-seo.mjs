// Comprueba el HTML prerenderizado: cada página indexable con title, description y canonical propios
// y sin duplicados entre URLs. Avisa en el log del build; con --strict falla (para usar en CI).
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "dist");
const files = [];
async function walk(d) {
  for (const e of await fs.readdir(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory() && e.name !== "assets") await walk(p);
    else if (e.name.endsWith(".html") && e.name !== "index.html") files.push(p);
  }
}
await walk(DIST);
const seen = { title: new Map(), canonical: new Map() };
const problems = [];
for (const f of files) {
  const h = await fs.readFile(f, "utf8");
  const rel = "/" + path.relative(DIST, f).replace(/\.html$/, "");
  if (/name="robots" content="noindex/.test(h)) continue;
  const title = h.match(/<title>([^<]*)<\/title>/)?.[1] || "";
  const canon = h.match(/<link rel="canonical" href="([^"]+)"/)?.[1] || "";
  const desc = h.match(/<meta name="description" content="([^"]*)"/)?.[1] || "";
  if (!title) problems.push(`${rel}: sin title`);
  if (!canon) problems.push(`${rel}: sin canonical`);
  else if (!canon.endsWith(rel)) problems.push(`${rel}: canonical apunta a ${canon}`);
  if (desc.length < 50) problems.push(`${rel}: description corta o vacía`);
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${rel}: ${h1} H1 (debe haber uno)`);
  if (/—/.test(title + desc)) problems.push(`${rel}: raya larga en title o description`);
  for (const [k, v] of [["title", title], ["canonical", canon]]) {
    if (!v) continue;
    if (seen[k].has(v)) problems.push(`${rel}: ${k} repetido con ${seen[k].get(v)}`);
    else seen[k].set(v, rel);
  }
}
console.log(`check-seo: ${files.length} páginas revisadas, ${problems.length} avisos`);
problems.slice(0, 40).forEach((p) => console.log("  - " + p));
if (problems.length && process.argv.includes("--strict")) process.exit(1);
