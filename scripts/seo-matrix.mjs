// Amplía src/lib/seo-pages.ts con nuevas combinaciones puesto x ciudad que tienen ofertas reales hoy.
// Solo añade una página si, tras quitar lo que no es del puesto y lo de más de 45 días, quedan 8 o más ofertas.
// Las páginas que ya existen se conservan siempre (no se rompen URLs).
// Uso: node scripts/seo-matrix.mjs   (lee la base pública; tarda unos minutos, va despacio para no saturarla)

import { build } from "esbuild";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIN = 8;

async function loadTs(entry) {
  const out = await build({ entryPoints: [path.join(ROOT, entry)], bundle: true, platform: "node", format: "esm", write: false, logLevel: "silent", alias: { "@": path.join(ROOT, "src") } });
  const tmp = path.join(ROOT, "node_modules", ".seo-matrix", `${path.basename(entry)}.${Date.now()}.mjs`);
  await fs.mkdir(path.dirname(tmp), { recursive: true });
  await fs.writeFile(tmp, out.outputFiles[0].text);
  return import(pathToFileURL(tmp).href);
}

const slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// [consulta, nombre visible]
const ROLES = {
  es: [["marketing", "Marketing"], ["ventas", "Ventas"], ["desarrollador", "Desarrollador"], ["atencion al cliente", "Atención al cliente"], ["camarero", "Camarero"], ["cocinero", "Cocinero"], ["dependiente", "Dependiente"], ["administrativo", "Administrativo"], ["diseñador", "Diseñador"], ["recursos humanos", "Recursos humanos"], ["contable", "Contable"], ["enfermero", "Enfermero"], ["logistica", "Logística"], ["data", "Data"], ["product manager", "Product manager"], ["ingeniero", "Ingeniero"], ["comercial", "Comercial"], ["profesor", "Profesor"], ["abogado", "Abogado"], ["recepcionista", "Recepcionista"], ["conductor", "Conductor"], ["electricista", "Electricista"], ["mecanico", "Mecánico"], ["project manager", "Project manager"], ["devops", "DevOps"], ["frontend", "Frontend"], ["backend", "Backend"], ["analista financiero", "Analista financiero"], ["auxiliar de enfermeria", "Auxiliar de enfermería"], ["limpieza", "Limpieza"]],
  en: [["sales", "Sales"], ["software engineer", "Software engineer"], ["customer support", "Customer support"], ["designer", "Designer"], ["data analyst", "Data analyst"], ["recruiter", "Recruiter"], ["accountant", "Accountant"], ["nurse", "Nurse"], ["project manager", "Project manager"], ["devops", "DevOps"], ["frontend", "Frontend"], ["backend", "Backend"], ["marketing manager", "Marketing manager"], ["product manager", "Product manager"], ["waiter", "Waiter"], ["chef", "Chef"], ["teacher", "Teacher"], ["data scientist", "Data scientist"], ["machine learning engineer", "Machine learning engineer"], ["financial analyst", "Financial analyst"], ["operations manager", "Operations manager"], ["business analyst", "Business analyst"], ["account manager", "Account manager"], ["hr", "HR"], ["electrician", "Electrician"], ["driver", "Driver"], ["full stack developer", "Full stack developer"], ["ux designer", "UX designer"], ["content writer", "Content writer"], ["customer success", "Customer success"]],
};
// [consulta en la base, nombre visible]
const CITIES = {
  es: [["remoto", "Remoto"], ["Madrid", "Madrid"], ["Barcelona", "Barcelona"], ["Valencia", "Valencia"], ["Sevilla", "Sevilla"], ["Málaga", "Málaga"], ["Bilbao", "Bilbao"], ["Zaragoza", "Zaragoza"], ["Alicante", "Alicante"], ["Palma", "Palma"], ["Murcia", "Murcia"], ["Valladolid", "Valladolid"], ["Las Palmas", "Las Palmas"], ["Lisbon", "Lisboa"], ["London", "Londres"], ["Mexico", "México"], ["Bogota", "Bogotá"], ["Buenos Aires", "Buenos Aires"], ["Santiago", "Santiago de Chile"], ["Lima", "Lima"], ["Medellin", "Medellín"], ["Monterrey", "Monterrey"], ["Guadalajara", "Guadalajara"], ["Montevideo", "Montevideo"], ["Quito", "Quito"]],
  en: [["remote", "Remote"], ["London", "London"], ["New York", "New York"], ["Berlin", "Berlin"], ["Amsterdam", "Amsterdam"], ["Dublin", "Dublin"], ["Paris", "Paris"], ["Lisbon", "Lisbon"], ["Manchester", "Manchester"], ["San Francisco", "San Francisco"], ["Toronto", "Toronto"], ["Sydney", "Sydney"], ["Singapore", "Singapore"], ["Dubai", "Dubai"], ["Munich", "Munich"], ["Zurich", "Zurich"], ["Stockholm", "Stockholm"], ["Copenhagen", "Copenhagen"], ["Warsaw", "Warsaw"], ["Barcelona", "Barcelona"], ["Madrid", "Madrid"], ["Austin", "Austin"], ["Chicago", "Chicago"], ["Los Angeles", "Los Angeles"], ["Boston", "Boston"], ["Seattle", "Seattle"], ["Edinburgh", "Edinburgh"], ["Prague", "Prague"], ["Vienna", "Vienna"], ["Milan", "Milan"]],
};

async function main() {
  const jb = await fs.readFile(path.join(ROOT, "src/lib/jb.ts"), "utf8");
  const SB_URL = jb.match(/SB_URL = "([^"]+)"/)[1];
  const ANON = jb.match(/"(eyJ[^"]+)"/)[1];
  const { rankJobs } = await loadTs("src/lib/clean.ts");
  const file = path.join(ROOT, "src/lib/seo-pages.ts");
  const src = await fs.readFile(file, "utf8");
  const i = src.indexOf("= [") + 2;
  const j = src.indexOf("];") + 1;
  const pages = JSON.parse(src.slice(i, j));
  const have = new Set(pages.map((p) => `${p.l}:${p.s}`));

  const jobs = [];
  for (const l of ["es", "en"])
    for (const [q, role] of ROLES[l])
      for (const [w, city] of [["", ""], ...CITIES[l]]) {
        const s = slugify(role) + (city ? `${l === "es" ? "-en-" : "-in-"}${slugify(city)}` : "");
        if (!have.has(`${l}:${s}`)) jobs.push({ l, s, q, w, role, city });
      }
  console.log(`candidatas: ${jobs.length}`);
  const added = [];
  let k = 0;
  async function worker() {
    while (k < jobs.length) {
      const c = jobs[k++];
      let got = null;
      for (let t = 0; t < 3 && !got; t++) {
        try {
          const r = await fetch(`${SB_URL}/rest/v1/rpc/jb_search_jobs`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_q: c.q, p_where: c.w, p_limit: 60 }) });
          if (r.ok) got = await r.json();
          else await new Promise((res) => setTimeout(res, 3000));
        } catch {
          await new Promise((res) => setTimeout(res, 3000));
        }
      }
      if (Array.isArray(got)) {
        const recent = got.filter((x) => !x.posted_at || Date.now() - new Date(x.posted_at).getTime() < 45 * 86400000);
        const n = rankJobs(recent, c.q).main.length;
        if (n >= MIN) added.push(c);
      }
      await new Promise((res) => setTimeout(res, 250));
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  added.sort((a, b) => (a.l + a.s).localeCompare(b.l + b.s));
  const all = [...pages, ...added];
  await fs.writeFile(file, src.slice(0, i) + JSON.stringify(all) + src.slice(j));
  await fs.rm(path.join(ROOT, "node_modules", ".seo-matrix"), { recursive: true, force: true });
  console.log(`añadidas ${added.length} páginas; total ${all.length}`);
}
main();
