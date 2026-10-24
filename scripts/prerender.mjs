// Jobersity — prerender después de `vite build`.
//
// La web es una SPA: sin esto, Google, LinkedIn o WhatsApp reciben un <div id="root"> vacío.
// Este script escribe un index.html por cada página pública (dist/empleo/marketing-en-madrid/index.html…)
// con su título, descripción, canonical, hreflang, Open Graph, datos estructurados y el contenido
// principal en HTML. Al cargar, React sustituye ese contenido por la página interactiva.
//
// También genera dist/sitemap.xml con fechas reales y las ofertas activas.
// Nunca rompe el build: si algo falla (p. ej. sin red), avisa y deja la SPA como estaba.

import { build } from "esbuild";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SITE = "https://jobersity.com";
const TODAY = new Date().toISOString().slice(0, 10);
const LEGAL_DATE = "2026-10-23";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Carga módulos TypeScript del proyecto (textos, lista de páginas, configuración) sin duplicarlos aquí
async function loadTs(entry) {
  const out = await build({ entryPoints: [path.join(ROOT, entry)], bundle: true, platform: "node", format: "esm", write: false, logLevel: "silent", alias: { "@": path.join(ROOT, "src") }, define: { "import.meta.env": "{}" } });
  const tmp = path.join(ROOT, "node_modules", ".prerender", `${path.basename(entry)}.${Date.now()}.mjs`);
  await fs.mkdir(path.dirname(tmp), { recursive: true });
  await fs.writeFile(tmp, out.outputFiles[0].text);
  return import(pathToFileURL(tmp).href);
}

async function rpc(fn, body, ms = 8000) {
  const { SB_URL, SB_ANON } = rpc.cfg;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: SB_ANON, Authorization: `Bearer ${SB_ANON}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k], k);
      }
    }),
  );
  return out;
}

function page(tpl, { lang, title, desc, path: p, alt, image, ld, body, noindex }) {
  let h = tpl;
  h = h.replace(/<html lang="[^"]*">/, `<html lang="${lang}">`);
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  h = h.replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(desc)}" />`);
  h = h.replace(/<meta name="robots" content="[^"]*"\s*\/?>/, `<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}" />`);
  // canonical y hreflang de esta página (se quitan los de la plantilla)
  h = h.replace(/\s*<link rel="canonical"[^>]*>/g, "").replace(/\s*<link rel="alternate" hreflang[^>]*>/g, "");
  const links = [`<link rel="canonical" href="${SITE}${p}" />`, ...Object.entries(alt || {}).map(([hl, ap]) => `<link rel="alternate" hreflang="${hl}" href="${SITE}${ap}" />`)];
  h = h.replace("</title>", `</title>\n    ${links.join("\n    ")}`);
  const img = image || `${SITE}/${lang === "es" ? "og-es.png" : "og-en.png"}`;
  const og = {
    "og:url": `${SITE}${p}`, "og:title": title, "og:description": desc, "og:image": img,
    "og:locale": lang === "es" ? "es_ES" : "en_GB", "og:locale:alternate": lang === "es" ? "en_GB" : "es_ES",
  };
  for (const [k, v] of Object.entries(og)) h = h.replace(new RegExp(`<meta property="${k}" content="[^"]*"\\s*/?>`), `<meta property="${k}" content="${esc(v)}" />`);
  for (const [k, v] of Object.entries({ "twitter:title": title, "twitter:description": desc, "twitter:image": img })) h = h.replace(new RegExp(`<meta name="${k}" content="[^"]*"\\s*/?>`), `<meta name="${k}" content="${esc(v)}" />`);
  if (ld) h = h.replace("</head>", `  <script type="application/ld+json" id="jb-ld">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n  </head>`);
  h = h.replace('<div id="root"></div>', `<div id="root"><div class="jb-pre" style="max-width:960px;margin:0 auto;padding:32px 16px;font-family:Inter,system-ui,sans-serif;color:#111827;line-height:1.5">${body}</div></div>`);
  return h;
}

// /empleo/marketing → dist/empleo/marketing.html: los hosting estáticos (Cloudflare Pages, Netlify…)
// lo sirven en /empleo/marketing sin redirigir a una URL con barra final.
async function write(p, html) {
  const file = path.join(DIST, `${p.replace(/^\//, "")}.html`);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html);
}

const nav = (lang) => {
  const es = lang === "es";
  const L = es
    ? [["/es", "Inicio"], ["/empleos", "Ofertas de empleo"], ["/guias", "Guías"], ["/nota-cv", "Nota de tu CV"], ["/precios", "Precios"], ["/empresas", "Para empresas"], ["/ayuda", "Ayuda"]]
    : [["/en", "Home"], ["/jobs", "Jobs"], ["/guides", "Guides"], ["/cv-score", "CV score"], ["/pricing", "Pricing"], ["/business", "For companies"], ["/help", "Help"]];
  return `<nav aria-label="Jobersity">${L.map(([h, t]) => `<a href="${h}" style="margin-right:14px">${esc(t)}</a>`).join("")}</nav>`;
};
const cta = (lang, role) => `<p><a href="${lang === "es" ? "/es" : "/en"}${role ? `?role=${encodeURIComponent(role)}` : ""}#empezar" style="display:inline-block;background:#E8192C;color:#fff;font-weight:700;padding:12px 20px;border-radius:12px;text-decoration:none">${lang === "es" ? "Sube tu CV gratis" : "Upload your CV free"}</a></p>`;

async function main() {
  const tplPath = path.join(DIST, "index.html");
  const tpl = await fs.readFile(tplPath, "utf8");
  const { T } = await loadTs("src/lib/i18n.ts");
  const { SEO_PAGES, OLD_SLUGS, altFor, COUNTRIES, countryPath, pagesFor } = await loadTs("src/lib/seo-pages.ts");
  const { rankJobs, annualSalary } = await loadTs("src/lib/clean.ts");
  const { interviewQuestions } = await loadTs("src/lib/roles.ts");
  const { CONFIG } = await loadTs("src/config.ts");
  const jb = await fs.readFile(path.join(ROOT, "src/lib/jb.ts"), "utf8");
  rpc.cfg = { SB_URL: jb.match(/SB_URL = "([^"]+)"/)[1], SB_ANON: jb.match(/"(eyJ[^"]+)"/)[1] };

  const urls = []; // [path, lastmod, alt]
  const add = (p, lastmod = TODAY, alt) => urls.push([p, lastmod, alt]);

  // ---- portada ----
  for (const lang of ["es", "en"]) {
    const t = T[lang];
    const body = [
      nav(lang),
      `<h1 style="font-size:40px;line-height:1.1">${esc(t.h1a)} ${esc(t.h1b)}</h1>`,
      `<p>${esc(t.sub)}</p>`,
      `<ul>${t.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`,
      cta(lang),
      `<h2>${esc(t.how_t)}</h2><ol>${t.how.map(([h, d]) => `<li><b>${esc(h)}.</b> ${esc(d)}</li>`).join("")}</ol>`,
      `<h2>${esc(t.price_t)}</h2><p><b>${esc(t.free)} · 0 €</b>: ${t.free_list.map(esc).join(" · ")}</p><p><b>Pro · ${CONFIG.proPriceEur} € ${esc(t.per_month)}</b>: ${t.pro_list.map(esc).join(" · ")} · ${esc(t.pro_guarantee)}</p>`,
      `<h2>${esc(t.faq_t)}</h2>${t.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}`,
    ].join("\n");
    const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    const title = lang === "es" ? "Jobersity · Entrevistas de trabajo mientras duermes" : "Jobersity · Land job interviews while you sleep";
    const alt = { es: "/es", en: "/en", "x-default": "/" };
    await write(`/${lang}`, page(tpl, { lang, title, desc: t.sub, path: `/${lang}`, alt, ld, body }));
    add(`/${lang}`, TODAY, alt);
    if (lang === "es") {
      // la raíz sirve también de plantilla para rutas privadas (/panel, /oferta…): sin canonical fijo
      let root = page(tpl, { lang, title, desc: t.sub, path: "/", alt, ld, body });
      root = root.replace(/\s*<link rel="canonical"[^>]*>/, "").replace(/\s*<link rel="alternate" hreflang[^>]*>/g, "");
      await fs.writeFile(tplPath, root);
      add("/", TODAY, alt);
    }
  }

  // ---- páginas de empleo: datos reales de hoy ----
  // despacio (3 a la vez) y con reintentos: el borde limita a ~150 peticiones cada 10 s por IP
  const results = await pool(SEO_PAGES, 3, async (p) => {
    for (let t = 0; t < 4; t++) {
      const r = await rpc("jb_search_jobs", { p_q: p.q, p_where: p.w, p_limit: 60 });
      if (Array.isArray(r)) return r;
      await new Promise((res) => setTimeout(res, 2500 * (t + 1)));
    }
    return null;
  });
  const online = results.some((r) => Array.isArray(r) && r.length);
  const ogFiles = new Set(await fs.readdir(path.join(DIST, "og")).catch(() => []));
  const offerIds = new Map();
  const salaryRows = [];
  const pct = (arr, p) => arr[Math.min(arr.length - 1, Math.floor(p * (arr.length - 1)))];
  const year = new Date().getFullYear();
  for (const [i, p] of SEO_PAGES.entries()) {
    const es = p.l === "es";
    const base = es ? "/empleo/" : "/jobs/";
    const jobs = rankJobs((Array.isArray(results[i]) ? results[i] : []).filter((j) => !j.posted_at || Date.now() - new Date(j.posted_at).getTime() < 45 * 86400000), p.q).main.slice(0, 40);
    const where = p.city ? (es ? ` en ${p.city}` : ` in ${p.city}`) : "";
    const h1 = p.city ? (es ? `Empleo de ${p.role} en ${p.city}` : `${p.role} jobs in ${p.city}`) : es ? `Ofertas de empleo de ${p.role}` : `${p.role} jobs`;
    const n = jobs.length;
    {
      const sals = jobs.map((j) => annualSalary(j.salary)).filter(Boolean);
      const counts = {};
      sals.forEach((x) => (counts[x.cur] = (counts[x.cur] || 0) + 1));
      const cur = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
      const sel = sals.filter((x) => x.cur === cur);
      if (sel.length >= 5) salaryRows.push({ l: p.l, s: p.s, role: p.role, city: p.city, cur, p25: Math.round(pct(sel.map((x) => x.lo).sort((a, b) => a - b), 0.25) / 100) * 100, p75: Math.round(pct(sel.map((x) => x.hi).sort((a, b) => a - b), 0.75) / 100) * 100, n: sel.length });
    }
    const title = online
      ? es ? `${n} ofertas de ${p.role}${where} (${year}) | Jobersity` : `${n} ${p.role} jobs${where} (${year}) | Jobersity`
      : `${h1} | Jobersity`;
    const desc = es
      ? `${online ? `${n} ofertas` : "Ofertas"} de ${p.role}${where} publicadas recientemente. Sube tu CV y tu agente de Jobersity aplica por ti y te prepara la entrevista con IA.`
      : `${online ? `${n} recent` : "Recent"} ${p.role} jobs${where}. Upload your CV and your Jobersity agent applies for you and preps your interview with AI.`;
    const list = jobs
      .map((j) => {
        const meta = [j.company, j.location, j.remote ? (es ? "Remoto" : "Remote") : "", j.salary].filter(Boolean).map(esc).join(" · ");
        const linkable = j.source !== "adzuna";
        if (linkable) offerIds.set(j.id, j.posted_at ? j.posted_at.slice(0, 10) : TODAY);
        return `<li>${linkable ? `<a href="/oferta/${j.id}">${esc(j.title)}</a>` : esc(j.title)} · ${meta}</li>`;
      })
      .join("");
    const related = SEO_PAGES.filter((x) => x.l === p.l && x.s !== p.s && (x.q === p.q || (p.w && x.w === p.w))).map((x) => `<a href="${base}${x.s}" style="margin-right:10px">${esc(x.city ? `${x.role} · ${x.city}` : x.role)}</a>`).join("");
    const body = [
      nav(p.l),
      `<p><a href="${es ? "/empleos" : "/jobs"}">${es ? "Ofertas" : "Jobs"}</a> › ${esc(p.role)}${p.city ? ` › ${esc(p.city)}` : ""}</p>`,
      `<h1>${esc(h1)}</h1>`,
      `<p>${esc(desc)}</p>`,
      cta(p.l, p.role),
      list ? `<ul>${list}</ul>` : "",
      interviewQuestions(p.role, p.l).length ? `<h2>${es ? `Preguntas de entrevista habituales para ${esc(p.role)}` : `Common ${esc(p.role)} interview questions`}</h2><ul>${interviewQuestions(p.role, p.l).map((q) => `<li>${esc(q)}</li>`).join("")}</ul>` : "",
      related ? `<h2>${es ? "Búsquedas relacionadas" : "Related searches"}</h2><p>${related}</p>` : "",
    ].join("\n");
    const ld = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: es ? "Ofertas" : "Jobs", item: `${SITE}${es ? "/empleos" : "/jobs"}` }, { "@type": "ListItem", position: 2, name: h1, item: `${SITE}${base}${p.s}` }] },
        { "@type": "ItemList", name: h1, itemListElement: jobs.filter((j) => j.source !== "adzuna").slice(0, 20).map((j, k) => ({ "@type": "ListItem", position: k + 1, url: `${SITE}/oferta/${j.id}`, name: j.title })) },
      ],
    };
    // menos de 5 ofertas: la página existe para quien llega, pero no se indexa (contenido escaso)
    const empty = online && Array.isArray(results[i]) && n < 5;
    await write(`${base}${p.s}`, page(tpl, { lang: p.l, title, desc, path: `${base}${p.s}`, alt: altFor(p.l, p.s), image: ogFiles.has(`${es ? "empleo" : "jobs"}-${p.s}.png`) ? `${SITE}/og/${es ? "empleo" : "jobs"}-${p.s}.png` : undefined, ld, body, noindex: empty }));
    if (!empty) add(`${base}${p.s}`, TODAY, altFor(p.l, p.s));
  }

  // ---- tipos de cambio del BCE (para mostrar sueldos en euros) ----
  try {
    const x = await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml").then((r) => r.text());
    const date = x.match(/time='([\d-]+)'/)?.[1];
    const rates = Object.fromEntries([...x.matchAll(/currency='([A-Z]{3})' rate='([\d.]+)'/g)].map((m) => [m[1], Number(m[2])]));
    if (date && Object.keys(rates).length > 10) await fs.writeFile(path.join(DIST, "fx.json"), JSON.stringify({ date, rates }));
  } catch {
    console.warn("prerender: sin tipos de cambio del BCE");
  }

  // ---- sueldos ----
  salaryRows.sort((a, b) => b.p75 - a.p75);
  await fs.writeFile(path.join(DIST, "salarios.json"), JSON.stringify(salaryRows));
  await fs.writeFile(path.join(DIST, "sueldos.csv"), ["idioma,pagina,puesto,ciudad,moneda,p25_anual,p75_anual,ofertas_con_sueldo,fecha", ...salaryRows.map((r) => [r.l, `${SITE}${r.l === "es" ? "/empleo/" : "/jobs/"}${r.s}`, `"${r.role}"`, `"${r.city}"`, r.cur, r.p25, r.p75, r.n, TODAY].join(","))].join("\n") + "\n");
  for (const lang of ["es", "en"]) {
    const es = lang === "es";
    const rows = salaryRows.filter((r) => r.l === lang);
    const p = es ? "/sueldos" : "/salaries";
    const alt = { es: "/sueldos", en: "/salaries", "x-default": "/sueldos" };
    const fmt = (x) => x.toLocaleString(es ? "es-ES" : "en-GB");
    const body = `${nav(lang)}<h1>${es ? "Sueldos por puesto y ciudad" : "Pay by role and city"}</h1><p>${es ? "Mitad central (percentil 25 a 75) de los sueldos anuales brutos publicados en ofertas reales de los últimos 45 días." : "Middle half (25th to 75th percentile) of gross yearly pay published in real job ads from the last 45 days."}</p><table><tr><th>${es ? "Puesto" : "Role"}</th><th>${es ? "Ciudad" : "City"}</th><th>${es ? "Sueldo habitual" : "Typical pay"}</th><th>n</th></tr>${rows.map((r) => `<tr><td><a href="${es ? "/empleo/" : "/jobs/"}${r.s}">${esc(r.role)}</a></td><td>${esc(r.city || (es ? "Todas" : "All"))}</td><td>${fmt(r.p25)} - ${fmt(r.p75)} ${r.cur}</td><td>${r.n}</td></tr>`).join("")}</table>`;
    const ld = { "@context": "https://schema.org", "@type": "Dataset", name: es ? "Sueldos publicados en ofertas de empleo por puesto y ciudad" : "Pay published in job ads by role and city", description: es ? "Percentiles 25 y 75 del sueldo anual bruto publicado en ofertas reales de los últimos 45 días, por puesto y ciudad." : "25th and 75th percentile of gross yearly pay published in real job ads from the last 45 days, by role and city.", creator: { "@type": "Organization", name: "Jobersity" }, dateModified: TODAY, license: "https://creativecommons.org/licenses/by/4.0/", url: `${SITE}${p}` };
    await write(p, page(tpl, { lang, title: es ? `Sueldos por puesto y ciudad según ofertas reales (${year}) | Jobersity` : `Pay by role and city from real job ads (${year}) | Jobersity`, desc: es ? "Rango de sueldo habitual (percentil 25 a 75) publicado en ofertas de empleo reales de las últimas semanas, por puesto y ciudad. Con metodología abierta." : "Typical pay range (25th to 75th percentile) published in real job ads from recent weeks, by role and city. Open methodology.", path: p, alt, ld, body }));
    add(p, TODAY, alt);
  }

  // ---- países y regiones ----
  for (const c of COUNTRIES) {
    const es = c.l === "es";
    const list = pagesFor(c);
    const h1 = es ? `Ofertas de empleo en ${c.name}` : `Jobs in ${c.name}`;
    const cities = c.cities.filter((x) => list.some((p) => p.city === x));
    const body = `${nav(c.l)}<h1>${esc(h1)}</h1>${cities.map((city) => `<h2>${esc(city)}</h2><ul>${list.filter((p) => p.city === city).map((p) => `<li><a href="${es ? "/empleo/" : "/jobs/"}${p.s}">${esc(p.role)}</a></li>`).join("")}</ul>`).join("")}`;
    await write(countryPath(c), page(tpl, { lang: c.l, title: es ? `${h1}: por ciudad y puesto (${year}) | Jobersity` : `${h1} by city and role (${year}) | Jobersity`, desc: es ? `Ofertas de empleo actualizadas cada día en ${c.name}: ${cities.slice(0, 6).join(", ")} y más. Elige ciudad y puesto o deja que tu agente aplique por ti.` : `Jobs updated every day in ${c.name}: ${cities.slice(0, 6).join(", ")} and more. Pick a city and role or let your agent apply for you.`, path: countryPath(c), body }));
    add(countryPath(c), TODAY);
  }

  // ---- empresas que contratan (las fichas /empresa/<slug> las pinta el Worker) ----
  {
    const top = (await rpc("jb_companies_top", { p_limit: 400 })) || [];
    const NOTC = /^(h[ií]brido|hybrid|flexible.*|remote.*|remoto.*|worldwide|anywhere|espa[nñ]a|spain|united states|usa|uk|united kingdom|schweiz|deutschland|germany|france|europe|emea)$/i;
    for (const lang of ["es", "en"]) {
      const es = lang === "es";
      const p = es ? "/empresas-que-contratan" : "/companies-hiring";
      const alt = { es: "/empresas-que-contratan", en: "/companies-hiring", "x-default": "/empresas-que-contratan" };
      const rows = top.filter((x) => x.jobs >= 5);
      const body = `${nav(lang)}<h1>${es ? "Empresas que están contratando" : "Companies hiring now"}</h1><p>${es ? "Empresas con 5 o más ofertas publicadas en las últimas semanas. Se actualiza cada hora." : "Companies with 5 or more jobs posted in recent weeks. Updated every hour."}</p><ul>${rows.map((x) => `<li><a href="${es ? "/empresa/" : "/company/"}${x.slug}">${esc(x.name)}</a>: ${x.jobs} ${es ? "ofertas" : "jobs"}${(x.cities || []).filter((c) => c && !NOTC.test(c)).length ? " · " + esc((x.cities || []).filter((c) => c && !NOTC.test(c)).slice(0, 2).join(", ")) : ""}</li>`).join("")}</ul>`;
      await write(p, page(tpl, { lang, title: es ? `Empresas que están contratando ahora (${year}) | Jobersity` : `Companies hiring now (${year}) | Jobersity`, desc: es ? "Las empresas con más ofertas de empleo abiertas en las últimas semanas, con sus ciudades y cuánto contratan en remoto." : "The companies with the most open jobs in recent weeks, with their cities and how much they hire remotely.", path: p, alt, body }));
      add(p, TODAY, alt);
    }
  }

  // ---- índices de empleo ----
  for (const lang of ["es", "en"]) {
    const es = lang === "es";
    const base = es ? "/empleo/" : "/jobs/";
    const pages = SEO_PAGES.filter((p) => p.l === lang);
    const roles = [...new Set(pages.map((p) => p.role))];
    const body = [
      nav(lang),
      `<h1>${es ? "Ofertas de empleo por puesto y ciudad" : "Jobs by role and city"}</h1>`,
      ...roles.map((r) => `<h2>${esc(r)}</h2><ul>${pages.filter((p) => p.role === r).map((p) => `<li><a href="${base}${p.s}">${esc(p.city ? `${r} ${es ? "en" : "in"} ${p.city}` : `${es ? "Todas las ofertas de" : "All"} ${r}`)}</a></li>`).join("")}</ul>`),
    ].join("\n");
    const p = es ? "/empleos" : "/jobs";
    const alt = { es: "/empleos", en: "/jobs", "x-default": "/empleos" };
    await write(p, page(tpl, { lang, title: es ? `Ofertas de empleo por puesto y ciudad (${year}) · Jobersity` : `Jobs by role and city (${year}) · Jobersity`, desc: es ? "Ofertas de empleo actualizadas cada día en España, Latinoamérica, Europa y en remoto. Sube tu CV y tu agente aplica por ti." : "Jobs updated every day across Europe, the US and remote. Upload your CV and your agent applies for you.", path: p, alt, body }));
    add(p, TODAY, alt);
  }

  // ---- guías ----
  const { GUIDES, guidePath } = await loadTs("src/lib/guides.ts");
  const { DOCS } = await loadTs("src/lib/docs.ts");
  const ALLG = [...GUIDES, ...DOCS];
  for (const lang of ["es", "en"]) {
    const es = lang === "es";
    const list = GUIDES.filter((g) => g.l === lang);
    const p = es ? "/guias" : "/guides";
    const alt = { es: "/guias", en: "/guides", "x-default": "/guias" };
    const body = `${nav(lang)}<h1>${es ? "Guías para encontrar trabajo" : "Job search guides"}</h1><ul>${list.map((g) => `<li><a href="${guidePath(g)}">${esc(g.h1)}</a>: ${esc(g.desc)}</li>`).join("")}</ul>`;
    await write(p, page(tpl, { lang, title: es ? "Guías para encontrar trabajo: CV, entrevistas y empleo en remoto | Jobersity" : "Job search guides: CVs, interviews and remote work | Jobersity", desc: es ? "Guías prácticas y actualizadas para preparar tu CV, tus entrevistas y tu búsqueda de empleo en España, Latinoamérica y en remoto." : "Practical, up-to-date guides to prepare your CV, your interviews and your job search, at home, abroad or remote.", path: p, alt, body }));
    add(p, LEGAL_DATE, alt);
  }
  for (const g of ALLG) {
    const other = ALLG.find((x) => x.l !== g.l && x.s === g.alt);
    const alt = other ? { [g.l]: guidePath(g), [other.l]: guidePath(other), "x-default": g.l === "es" ? guidePath(g) : guidePath(other) } : undefined;
    const body = [
      nav(g.l),
      `<h1>${esc(g.h1)}</h1>`,
      `<p>${esc(g.intro)}</p>`,
      ...g.sections.map((s) => `<h2>${esc(s.h)}</h2>${(s.p || []).map((x) => `<p>${esc(x)}</p>`).join("")}${s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`),
      `<h2>${g.l === "es" ? "Preguntas frecuentes" : "FAQ"}</h2>${g.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}`,
      g.sources ? `<h2>${g.l === "es" ? "Fuentes oficiales" : "Official sources"}</h2><ul>${g.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>` : "",
      cta(g.l),
    ].join("\n");
    const graph = [
      { "@type": "Article", headline: g.h1, description: g.desc, inLanguage: g.l, dateModified: g.updated, author: { "@type": "Organization", name: "Jobersity" }, mainEntityOfPage: `${SITE}${guidePath(g)}` },
      { "@type": "FAQPage", mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ];
    if (g.howto) graph.push({ "@type": "HowTo", name: g.h1, description: g.desc, step: g.sections.map((x, i) => ({ "@type": "HowToStep", position: i + 1, name: x.h, text: [...(x.p || []), ...(x.list || [])].join(" ") })) });
    const ld = { "@context": "https://schema.org", "@graph": graph };
    await write(guidePath(g), page(tpl, { lang: g.l, title: g.title, desc: g.desc, path: guidePath(g), alt, ld, body }));
    add(guidePath(g), g.updated, alt);
  }

  // ---- páginas fijas ----
  const statics = [
    // [es, en, títuloES, títuloEN, descES, descEN, lastmod]
    ["/nota-cv", "/cv-score", "¿Cuánto vale tu CV? Nota gratis con IA en 1 minuto | Jobersity", "How good is your CV? Free AI score in 1 minute | Jobersity", "Sube tu CV y la IA te da una nota de 0 a 100, tus puntos fuertes y 5 cambios concretos para conseguir más entrevistas. Gratis y sin registro.", "Upload your CV and our AI gives you a 0-100 score, your strengths and 5 concrete changes to get more interviews. Free, no sign-up.", TODAY],
    ["/empresas", "/business", "Outplacement con IA para empresas | Jobersity", "AI outplacement for companies | Jobersity", `Cuando alguien sale de tu empresa, Jobersity le busca trabajo y le prepara las candidaturas y las entrevistas con IA. Desde ${CONFIG.b2bPriceEur} € por persona y mes.`, `When someone leaves your company, Jobersity finds them a job and preps their applications and interviews with AI. From €${CONFIG.b2bPriceEur} per person per month.`, LEGAL_DATE],
    ["/precios", "/pricing", "Precios: gratis o Pro con garantía de entrevista | Jobersity", "Pricing: free or Pro with an interview guarantee | Jobersity", `Plan gratuito con hasta ${CONFIG.freeAppsPerMonth} candidaturas al mes, o Pro por ${CONFIG.proPriceEur} €/mes con candidaturas sin límite mensual, carta con IA y garantía.`, `Free plan with up to ${CONFIG.freeAppsPerMonth} applications a month, or Pro for €${CONFIG.proPriceEur}/month with no monthly cap, AI cover letters and a guarantee.`, LEGAL_DATE],
    ["/como-aplicamos", "/how-we-apply", "Cómo enviamos tus candidaturas | Jobersity", "How we send your applications | Jobersity", "De dónde salen las ofertas, cómo se puntúa el encaje, cómo se prepara tu CV sin inventar nada y cuándo se envía.", "Where jobs come from, how fit is scored, how your CV is prepared without inventing anything and when it's sent.", LEGAL_DATE],
    ["/ayuda", "/help", "Centro de ayuda | Jobersity", "Help centre | Jobersity", "Formatos de CV, tu panel, cómo pausar candidaturas, la garantía Pro y cómo borrar tu cuenta.", "CV formats, your dashboard, pausing applications, the Pro guarantee and deleting your account.", LEGAL_DATE],
    ["/sobre-nosotros", "/about", "Quiénes somos | Jobersity", "About us | Jobersity", "Jobersity es un agente de empleo con IA de Equinox Investment Group LLC.", "Jobersity is an AI job agent by Equinox Investment Group LLC.", LEGAL_DATE],
    ["/privacidad", "/privacy", "Política de privacidad · Jobersity", "Privacy policy · Jobersity", "Qué datos tratamos, para qué, con quién los compartimos y cómo ejercer tus derechos.", "What data we process, why, who we share it with and how to exercise your rights.", LEGAL_DATE],
    ["/terminos", "/terms", "Términos del servicio · Jobersity", "Terms of service · Jobersity", "Condiciones del plan gratuito, del plan Pro y de su garantía.", "Conditions of the free plan, the Pro plan and its guarantee.", LEGAL_DATE],
    ["/aviso-legal", "/legal-notice", "Aviso legal · Jobersity", "Legal notice · Jobersity", "Quién es el titular de jobersity.com (Equinox Investment Group LLC), cómo contactar y las condiciones de uso del sitio web.", "Who owns jobersity.com (Equinox Investment Group LLC), how to contact us and the terms of use of the website.", LEGAL_DATE],
    ["/accesibilidad", "/accessibility", "Declaración de accesibilidad · Jobersity", "Accessibility statement · Jobersity", "Cómo hacemos Jobersity accesible y cómo contarnos un problema.", "How we make Jobersity accessible and how to report a problem.", LEGAL_DATE],
  ];
  for (const [pes, pen, tes, ten, des, den, lm] of statics) {
    const alt = { es: pes, en: pen, "x-default": pes };
    const extraEs = pes === "/nota-cv" ? "<h2>Qué mira la nota de tu CV</h2><ul><li>Claridad en los primeros segundos: titular, resumen y puesto que buscas.</li><li>Logros con cifras frente a listas de tareas.</li><li>Palabras clave de los puestos que buscas.</li><li>Formato legible para los programas de selección (ATS).</li><li>Longitud, huecos sin explicar, faltas y datos de contacto.</li></ul>" : "";
    const extraEn = pen === "/cv-score" ? "<h2>What your CV score looks at</h2><ul><li>Clarity in the first seconds: headline, summary and target role.</li><li>Achievements with numbers versus task lists.</li><li>Keywords from the roles you want.</li><li>A format applicant tracking systems (ATS) can read.</li><li>Length, gaps, typos and contact details.</li></ul>" : "";
    await write(pes, page(tpl, { lang: "es", title: tes, desc: des, path: pes, alt, body: `${nav("es")}<h1>${esc(tes.split(" | ")[0].split(" · ")[0])}</h1><p>${esc(des)}</p>${extraEs}${cta("es")}` }));
    await write(pen, page(tpl, { lang: "en", title: ten, desc: den, path: pen, alt, body: `${nav("en")}<h1>${esc(ten.split(" | ")[0].split(" · ")[0])}</h1><p>${esc(den)}</p>${extraEn}${cta("en")}` }));
    add(pes, lm, alt);
    add(pen, lm, alt);
  }
  await write("/cookies", page(tpl, { lang: "es", title: "Política de cookies · Jobersity", desc: "Qué cookies y almacenamiento local usa Jobersity, para qué sirve cada uno y cómo cambiar tu elección en cualquier momento.", path: "/cookies", body: `${nav("es")}<h1>Política de cookies</h1>` }));
  add("/cookies", LEGAL_DATE);
  for (const [p, l] of [["/acceso", "es"], ["/login", "en"]])
    await write(p, page(tpl, { lang: l, title: l === "es" ? "Acceder a mi panel · Jobersity" : "Log in to my dashboard · Jobersity", desc: l === "es" ? "Vuelve a tu panel de Jobersity." : "Get back to your Jobersity dashboard.", path: p, body: nav(l), noindex: true }));

  // ---- sitemap ----
  const xhtml = (alt) => (alt ? Object.entries(alt).map(([hl, p]) => `<xhtml:link rel="alternate" hreflang="${hl}" href="${SITE}${p}"/>`).join("") : "");
  const offers = [...offerIds.entries()].map(([id, d]) => [`/oferta/${id}`, d]);
  const head = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
  await fs.writeFile(path.join(DIST, "sitemap-pages.xml"), [...head, ...urls.map(([p, lm, alt]) => `  <url><loc>${SITE}${p}</loc><lastmod>${lm}</lastmod>${xhtml(alt)}</url>`), "</urlset>", ""].join("\n"));
  await fs.writeFile(path.join(DIST, "sitemap-offers.xml"), [...head, ...offers.map(([p, lm]) => `  <url><loc>${SITE}${p}</loc><lastmod>${lm}</lastmod></url>`), "</urlset>", ""].join("\n"));
  await fs.writeFile(
    path.join(DIST, "sitemap.xml"),
    ['<?xml version="1.0" encoding="UTF-8"?>', '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', `  <sitemap><loc>${SITE}/sitemap-pages.xml</loc><lastmod>${TODAY}</lastmod></sitemap>`, `  <sitemap><loc>${SITE}/sitemap-offers.xml</loc><lastmod>${TODAY}</lastmod></sitemap>`, `  <sitemap><loc>${SITE}/sitemap-companies.xml</loc><lastmod>${TODAY}</lastmod></sitemap>`, "</sitemapindex>", ""].join("\n"),
  );
  // redirecciones 301 de URLs antiguas (las aplica el Worker de Cloudflare)
  await fs.writeFile(path.join(DIST, "redirects.json"), JSON.stringify(Object.fromEntries(Object.entries(OLD_SLUGS).map(([a, b]) => [`/empleo/${a}`, `/empleo/${b}`]))));
  await fs.rm(path.join(ROOT, "node_modules", ".prerender"), { recursive: true, force: true });
  console.log(`prerender: ${urls.length} páginas, ${offers.length} ofertas en el sitemap${online ? "" : " (sin conexión a la base de datos: páginas sin listado)"}`);
}

main().catch((e) => {
  console.warn("prerender: no se ha podido completar, la web sigue funcionando como SPA.", e?.message || e);
  process.exitCode = 0;
});
