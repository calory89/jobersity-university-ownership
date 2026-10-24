import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { searchJobs, jobPublic, PubJob, JobDetail, track, slugify, saveLeadSafe, utm, sourceInfo } from "@/lib/jb";
import { SEO_PAGES, SeoPage } from "@/lib/seo-pages";
import { JobRow, ago } from "@/components/DemoSearch";
import { Shell, CopyText, RED, INK, MUTED, LINE } from "@/components/Site";
import { setMeta, SITE } from "@/lib/seo";
import { rankJobs, offerSnippet } from "@/lib/clean";
import { altFor, OLD_SLUGS } from "@/lib/seo-pages";
import { CONFIG } from "@/config";
import type { Lang } from "@/lib/i18n";

// Compatibilidad: otras páginas importaban Shell y setMeta desde aquí
export { Shell } from "@/components/Site";
export { setMeta } from "@/lib/seo";

// las descripciones vienen con entidades HTML (&nbsp;, &amp;…): se decodifican como texto, sin ejecutar nada
function decode(s: string): string {
  const t = document.createElement("textarea");
  t.innerHTML = s;
  return t.value.replace(/\u00a0/g, " ");
}

const pathFor = (lang: Lang, s: string) => `/${lang === "es" ? "empleo" : "jobs"}/${s}`;
const isRemote = (w: string) => /^(remoto|remote)$/i.test(w.trim());

function AgentCta({ lang, role, where }: { lang: Lang; role: string; where?: string }) {
  const es = lang === "es";
  const mode = where ? (isRemote(where) ? "remote" : "both") : "";
  return (
    <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl p-6 text-white sm:flex-row sm:items-center sm:justify-between" style={{ background: INK }}>
      <div className="min-w-0">
        <p className="text-lg font-extrabold">{es ? "No apliques una a una." : "Don't apply one by one."}</p>
        <p className="mt-1 text-sm opacity-85">
          {es
            ? `Sube tu CV y tu agente de Jobersity busca, prepara y envía tus candidaturas cada día (gratis hasta ${CONFIG.freeAppsPerMonth} al mes), y te avisa cuando una empresa quiere entrevistarte.`
            : `Upload your CV and your Jobersity agent finds, prepares and sends your applications every day (free up to ${CONFIG.freeAppsPerMonth} a month), and tells you when a company wants to interview you.`}
        </p>
      </div>
      <Link
        to={`${es ? "/es" : "/en"}?role=${encodeURIComponent(role)}${mode ? `&mode=${mode}` : ""}#empezar`}
        onClick={() => track("seo_cta", { role: role.slice(0, 60) })}
        className="whitespace-nowrap rounded-xl px-5 py-3 font-bold text-white"
        style={{ background: RED }}
      >
        {es ? "Activar mi agente gratis →" : "Activate my agent free →"}
      </Link>
    </div>
  );
}

// Aviso por email para quien aún no quiere subir su CV: crea su agente con este puesto y sitio
function AlertForm({ lang, role, where }: { lang: Lang; role: string; where: string }) {
  const es = lang === "es";
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setState("err");
    await saveLeadSafe({
      email: email.trim(), consent: true, source: "seo_alert", lang, utm: utm(), last_step: "seo_alert",
      target_role: role, work_mode: where ? (isRemote(where) ? "remote" : "cities") : "both", cities: where && !isRemote(where) ? where : undefined,
    });
    track("step_email", { from: "seo_alert" });
    setState("ok");
  }
  if (state === "ok")
    return (
      <p className="mt-6 rounded-2xl p-4 text-sm font-semibold" style={{ background: "#DCFCE7", color: "#166534" }} role="status">
        ✓ {es ? "Hecho. Te escribiremos cuando salgan ofertas nuevas como estas. Sube tu CV cuando quieras para que además apliquemos por ti." : "Done. We'll email you when new jobs like these appear. Upload your CV anytime and we'll also apply for you."}
      </p>
    );
  return (
    <form onSubmit={send} className="mt-6 rounded-2xl border p-4" style={{ borderColor: LINE }}>
      <label htmlFor="alert-em" className="text-sm font-bold">{es ? "¿Aún sin CV a mano? Te avisamos de las nuevas por email" : "No CV handy? Get new ones by email"}</label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input id="alert-em" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={es ? "tu@email.com" : "you@email.com"} className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-[16px] outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} aria-describedby={state === "err" ? "alert-err" : undefined} />
        <button className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: INK }}>{es ? "Avisarme" : "Notify me"}</button>
      </div>
      {state === "err" && <p id="alert-err" className="mt-2 text-sm font-semibold" style={{ color: RED }} role="alert">{es ? "Revisa el email: falta algo (p. ej. nombre@gmail.com)." : "Check the email: something's missing (e.g. name@gmail.com)."}</p>}
      <p className="mt-2 text-xs" style={{ color: MUTED }}>
        {es ? "Sin spam: solo ofertas de esta búsqueda. Te das de baja con un clic. " : "No spam: only jobs for this search. Unsubscribe in one click. "}
        <Link to={es ? "/privacidad" : "/privacy"} className="underline">{es ? "Privacidad" : "Privacy"}</Link>
      </p>
    </form>
  );
}

type Sal = { cur: string; per: "m" | "y"; lo: number; hi: number };
function parseSalary(raw: string | null): Sal | null {
  const s = (raw || "").replace(/\./g, "").replace(/,(\d{3})/g, "$1");
  const nums = (s.match(/\d{4,7}/g) || []).map(Number).filter((n) => n >= 800 && n <= 900000);
  const cur = (s.match(/\b(EUR|USD|GBP|MXN|ARS|COP|CHF|DKK|SEK|PLN|CAD|AUD)\b/i)?.[1] || (s.includes("€") ? "EUR" : s.includes("$") ? "USD" : s.includes("£") ? "GBP" : "")).toUpperCase();
  if (!nums.length || !cur) return null;
  const per = /mes|month/i.test(s) ? "m" : "y";
  if (per === "y" && Math.max(...nums) < 8000) return null;
  return { cur, per, lo: Math.min(...nums), hi: Math.max(...nums) };
}

// Rango de sueldos publicado en las ofertas de la página (solo la moneda y periodo más frecuentes)
function salaryRange(jobs: PubJob[], lang: Lang): { text: string; n: number } | null {
  const rows = jobs.map((j) => parseSalary(j.salary)).filter(Boolean) as Sal[];
  if (rows.length < 3) return null;
  const key = (r: Sal) => r.cur + r.per;
  const counts = new Map<string, number>();
  rows.forEach((r) => counts.set(key(r), (counts.get(key(r)) || 0) + 1));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const sel = rows.filter((r) => key(r) === top);
  if (sel.length < 3) return null;
  const q = (arr: number[], p: number) => arr[Math.min(arr.length - 1, Math.floor(p * (arr.length - 1)))];
  const los = sel.map((r) => r.lo).sort((a, b) => a - b);
  const his = sel.map((r) => r.hi).sort((a, b) => a - b);
  const fmt = (n: number) => n.toLocaleString(lang === "es" ? "es-ES" : "en-GB");
  const per = sel[0].per === "m" ? (lang === "es" ? "/mes" : "/month") : lang === "es" ? "/año" : "/year";
  return { text: `${fmt(q(los, 0.25))} – ${fmt(q(his, 0.75))} ${sel[0].cur}${per}`, n: sel.length };
}

function topCompanies(jobs: PubJob[], n = 3): string[] {
  const c = new Map<string, number>();
  jobs.forEach((j) => j.company && c.set(j.company.trim(), (c.get(j.company.trim()) || 0) + 1));
  return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
}

function parseSlug(slug: string, lang: Lang): SeoPage {
  const known = SEO_PAGES.find((p) => p.s === slug && p.l === lang);
  if (known) return known;
  const sep = lang === "es" ? "-en-" : "-in-";
  const i = slug.lastIndexOf(sep);
  const q = (i > 0 ? slug.slice(0, i) : slug).replace(/-/g, " ");
  const w = i > 0 ? slug.slice(i + sep.length).replace(/-/g, " ") : "";
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return { l: lang, s: slug, q, w, role: cap(q), city: w ? cap(w) : "" };
}

function JobSearchBox({ lang, initialRole = "", initialWhere = "" }: { lang: Lang; initialRole?: string; initialWhere?: string }) {
  const es = lang === "es";
  const nav = useNavigate();
  const [q, setQ] = useState(initialRole);
  const [w, setW] = useState(initialWhere);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim().length < 2) return;
        track("demo_search", { q: q.slice(0, 60), where: w.slice(0, 40), from: "jobs_index" });
        nav(pathFor(lang, `${slugify(q)}${w.trim() ? `${es ? "-en-" : "-in-"}${slugify(w)}` : ""}`));
      }}
      className="mt-6 flex flex-col gap-2 sm:flex-row"
    >
      <label className="sr-only" htmlFor="js-q">{es ? "Puesto" : "Role"}</label>
      <input id="js-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={es ? "Puesto: marketing, ventas…" : "Role: marketing, sales…"} className="min-w-0 flex-[2] rounded-xl border bg-white px-4 py-3.5 text-[16px] outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} />
      <label className="sr-only" htmlFor="js-w">{es ? "Dónde" : "Where"}</label>
      <input id="js-w" value={w} onChange={(e) => setW(e.target.value)} placeholder={es ? "Ciudad o «remoto»" : "City or “remote”"} className="min-w-0 flex-1 rounded-xl border bg-white px-4 py-3.5 text-[16px] outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} />
      <button className="rounded-xl px-6 py-3.5 font-bold text-white" style={{ background: INK }}>{es ? "Buscar" : "Search"}</button>
    </form>
  );
}

// /empleos y /jobs: índice de búsquedas populares
export function JobsIndex({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const pages = SEO_PAGES.filter((p) => p.l === lang);
  const byRole = useMemo(() => {
    const m = new Map<string, SeoPage[]>();
    pages.forEach((p) => m.set(p.role, [...(m.get(p.role) || []), p]));
    return [...m.entries()];
  }, [pages]);
  useEffect(() => {
    setMeta(
      es ? `Ofertas de empleo por puesto y ciudad (${new Date().getFullYear()}) · Jobersity` : `Jobs by role and city (${new Date().getFullYear()}) · Jobersity`,
      es
        ? "Ofertas de empleo actualizadas cada día en España, Latinoamérica, Europa y en remoto, de portales de empleo y webs de empresas. Sube tu CV y tu agente aplica por ti."
        : "Jobs updated every day across Europe, the US and remote, from job boards and company career pages. Upload your CV and your agent applies for you.",
      es ? "/empleos" : "/jobs",
      lang,
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        url: SITE,
        name: "Jobersity",
        potentialAction: { "@type": "SearchAction", target: `${SITE}${es ? "/empleo/" : "/jobs/"}{search_term_string}`, "query-input": "required name=search_term_string" },
      },
      { alt: { es: "/empleos", en: "/jobs", "x-default": "/empleos" } },
    );
    track("view_seo", { page: "index" });
  }, [es, lang]);
  return (
    <Shell lang={lang}>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Ofertas de empleo por puesto y ciudad" : "Jobs by role and city"}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
        {es
          ? "Ofertas reales que recogemos cada día de portales de empleo (Adzuna, Himalayas, Arbeitnow, Get on Board) y de las webs de empleo de las empresas. Busca la tuya o elige una búsqueda popular:"
          : "Real jobs we collect every day from job boards (Adzuna, Himalayas, Arbeitnow, Get on Board) and company career pages. Search yours or pick a popular search:"}
      </p>
      <JobSearchBox lang={lang} />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {byRole.map(([role, list]) => (
          <section key={role} className="min-w-0">
            <h2 className="font-extrabold">{role}</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {list.map((p) => (
                <li key={p.s}>
                  <Link to={pathFor(lang, p.s)} className="hover:underline" style={{ color: MUTED }}>
                    {p.city ? `${role} ${es ? "en" : "in"} ${p.city}` : `${es ? "Todas las ofertas de" : "All"} ${role}${es ? "" : " jobs"}`}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-10 text-sm" style={{ color: MUTED }}>
        {es ? "También tenemos un catálogo con búsquedas en inglés: " : "We also have a catalogue of searches in Spanish: "}
        <Link to={es ? "/jobs" : "/empleos"} className="font-bold underline" hrefLang={es ? "en" : "es"}>{es ? "Jobs in English" : "Empleos en español"}</Link>
      </p>
    </Shell>
  );
}

type Filter = "all" | "remote" | "salary" | "week";

// /empleo/:slug y /jobs/:slug: ofertas de un puesto en una ciudad
export function JobSearchPage({ lang }: { lang: Lang }) {
  const { slug = "" } = useParams();
  if (lang === "es" && OLD_SLUGS[slug]) return <Navigate to={pathFor(lang, OLD_SLUGS[slug])} replace />;
  return <JobSearchPageInner lang={lang} slug={slug} />;
}

function JobSearchPageInner({ lang, slug }: { lang: Lang; slug: string }) {
  const es = lang === "es";
  const page = useMemo(() => parseSlug(slug, lang), [slug, lang]);
  const [jobs, setJobs] = useState<PubJob[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const year = new Date().getFullYear();
  const title = page.city
    ? es ? `Empleo de ${page.role} en ${page.city}` : `${page.role} jobs in ${page.city}`
    : es ? `Ofertas de empleo de ${page.role}` : `${page.role} jobs`;

  useEffect(() => {
    setJobs(null);
    setFilter("all");
    searchJobs(page.q, page.w, 60).then(setJobs);
    track("view_seo", { page: slug.slice(0, 80) });
  }, [page.q, page.w, slug]);

  // ofertas recientes primero; las de más de 30 días se marcan
  const ranked = useMemo(() => rankJobs((jobs || []).filter((j) => !j.posted_at || Date.now() - new Date(j.posted_at).getTime() < 45 * 86400000), page.q), [jobs, page.q]);
  const fresh = ranked.main;
  const related = ranked.related.slice(0, 8);
  const sal = useMemo(() => (jobs ? salaryRange(jobs, lang) : null), [jobs, lang]);
  const companies = useMemo(() => (jobs ? topCompanies(jobs) : []), [jobs]);
  const remoteShare = jobs && jobs.length ? Math.round((jobs.filter((j) => j.remote).length / jobs.length) * 100) : 0;

  const shown = useMemo(() => {
    if (filter === "remote") return fresh.filter((j) => j.remote);
    if (filter === "salary") return fresh.filter((j) => j.salary);
    if (filter === "week") return fresh.filter((j) => j.posted_at && Date.now() - new Date(j.posted_at).getTime() < 7 * 86400000);
    return fresh;
  }, [fresh, filter]);

  const faq: [string, string][] = useMemo(() => {
    if (!jobs || !jobs.length) return [];
    const where = page.city ? (es ? ` en ${page.city}` : ` in ${page.city}`) : "";
    const out: [string, string][] = [];
    if (sal)
      out.push(es
        ? [`¿Cuánto se cobra en un empleo de ${page.role}${where}?`, `En las ${sal.n} ofertas con sueldo publicado que tenemos ahora, el rango habitual es ${sal.text} (del percentil 25 al 75). Muchas ofertas no publican sueldo.`]
        : [`How much do ${page.role} jobs${where} pay?`, `Across the ${sal.n} current jobs that publish pay, the typical range is ${sal.text} (25th to 75th percentile). Many jobs don't publish pay.`]);
    if (companies.length)
      out.push(es
        ? [`¿Qué empresas están contratando ${page.role}${where}?`, `Ahora mismo las que más ofertas tienen publicadas son ${companies.join(", ")}.`]
        : [`Which companies are hiring ${page.role}${where}?`, `Right now the ones with the most open jobs are ${companies.join(", ")}.`]);
    out.push(es
      ? [`¿Hay ofertas de ${page.role} en remoto?`, `El ${remoteShare} % de las ofertas de esta búsqueda permiten trabajar en remoto.`]
      : [`Are there remote ${page.role} jobs?`, `${remoteShare}% of the jobs in this search allow remote work.`]);
    return out;
  }, [jobs, sal, companies, remoteShare, page.role, page.city, es]);

  useEffect(() => {
    if (jobs === null) return;
    const n = fresh.length;
    const crumbs = {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: es ? "Ofertas" : "Jobs", item: `${SITE}${es ? "/empleos" : "/jobs"}` },
        { "@type": "ListItem", position: 2, name: title, item: `${SITE}${pathFor(lang, slug)}` },
      ],
    };
    const list = {
      "@type": "ItemList",
      name: title,
      itemListElement: fresh.filter((j) => j.source !== "adzuna").slice(0, 20).map((j, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/oferta/${j.id}`, name: j.title })),
    };
    const faqLd = faq.length ? { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) } : null;
    setMeta(
      page.city
        ? es ? `${n} ofertas de ${page.role} en ${page.city} (${year}) | Jobersity` : `${n} ${page.role} jobs in ${page.city} (${year}) | Jobersity`
        : es ? `${n} ofertas de empleo de ${page.role} (${year}) | Jobersity` : `${n} ${page.role} jobs (${year}) | Jobersity`,
      es
        ? `${n} ofertas de ${page.role}${page.city ? ` en ${page.city}` : ""} publicadas recientemente${sal ? `, con sueldos de ${sal.text}` : ""}. Sube tu CV y tu agente de Jobersity aplica por ti y te prepara la entrevista con IA.`
        : `${n} recent ${page.role} jobs${page.city ? ` in ${page.city}` : ""}${sal ? `, paying ${sal.text}` : ""}. Upload your CV and your Jobersity agent applies for you and preps your interview with AI.`,
      pathFor(lang, slug),
      lang,
      { "@context": "https://schema.org", "@graph": [crumbs, list, ...(faqLd ? [faqLd] : [])] },
      { alt: altFor(lang, slug), noindex: n === 0, image: SEO_PAGES.some((p) => p.s === slug && p.l === lang) ? `${SITE}/og/${es ? "empleo" : "jobs"}-${slug}.png` : undefined },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs]);

  const sameRole = SEO_PAGES.filter((p) => p.l === lang && p.s !== slug && p.q === page.q);
  const sameCity = page.w ? SEO_PAGES.filter((p) => p.l === lang && p.s !== slug && p.w === page.w && p.q !== page.q) : [];
  const today = new Date().toLocaleDateString(es ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <Shell lang={lang}>
      <nav className="text-sm" style={{ color: MUTED }} aria-label={es ? "Ruta" : "Breadcrumb"}>
        <Link to={es ? "/empleos" : "/jobs"} className="hover:underline">{es ? "Ofertas" : "Jobs"}</Link>
        {page.city ? <> › <Link to={pathFor(lang, slugify(page.q))} className="hover:underline">{page.role}</Link> › {page.city}</> : <> › {page.role}</>}
      </nav>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
        {jobs === null
          ? es ? "Buscando ofertas…" : "Finding jobs…"
          : es
            ? `${fresh.length} ofertas publicadas en las últimas semanas, las más recientes primero.${remoteShare ? ` El ${remoteShare} % permite trabajar en remoto.` : ""}${companies.length ? ` Empresas que más contratan: ${companies.join(", ")}.` : ""}`
            : `${fresh.length} jobs posted in recent weeks, newest first.${remoteShare ? ` ${remoteShare}% allow remote work.` : ""}${companies.length ? ` Hiring the most: ${companies.join(", ")}.` : ""}`}
      </p>
      <p className="mt-1 text-xs" style={{ color: MUTED }}>{es ? `Actualizado el ${today}` : `Updated ${today}`}</p>
      {sal && (
        <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl px-4 py-2.5 text-sm" style={{ background: "#F3F4F6" }}>
          <b>💶 {es ? "Sueldo habitual" : "Typical pay"}:</b> {sal.text} · {es ? `según ${sal.n} ofertas con sueldo publicado` : `from ${sal.n} jobs with published pay`}
        </p>
      )}
      <AgentCta lang={lang} role={page.role} where={page.w} />

      {fresh.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={es ? "Filtrar" : "Filter"}>
          {(
            [["all", es ? "Todas" : "All"], ["remote", es ? "Solo remoto" : "Remote only"], ["salary", es ? "Con sueldo" : "With pay"], ["week", es ? "Última semana" : "Last 7 days"]] as [Filter, string][]
          ).map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className="rounded-full border px-3.5 py-2 text-sm font-bold" style={filter === k ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: LINE }}>
              {l}
            </button>
          ))}
        </div>
      )}
      <div className="mt-3 space-y-2" aria-live="polite">
        {jobs === null && [0, 1, 2, 3].map((i) => <div key={i} className="h-[74px] animate-pulse rounded-xl" style={{ background: "#F3F4F6" }} />)}
        {shown.slice(0, 40).map((j) => <JobRow key={j.id} j={j} lang={lang} />)}
        {jobs !== null && !shown.length && (
          <p className="rounded-xl border p-4 text-sm" style={{ borderColor: LINE, color: MUTED }}>
            {fresh.length
              ? es ? "Ninguna oferta cumple ese filtro ahora mismo." : "No jobs match that filter right now."
              : es ? "Ahora mismo no hay ofertas para esta búsqueda. Déjanos tu email o sube tu CV y te avisamos en cuanto salgan." : "No jobs for this search right now. Leave your email or upload your CV and we'll tell you as soon as they appear."}
          </p>
        )}
      </div>
      {related.length > 0 && filter === "all" && (
        <section className="mt-8">
          <h2 className="text-lg font-extrabold">{es ? "Otras ofertas que pueden interesarte" : "Other jobs you might like"}</h2>
          <p className="mt-1 text-sm" style={{ color: MUTED }}>{es ? `Aparecen al buscar «${page.role}»${page.city ? ` en ${page.city}` : ""}, pero el puesto no es exactamente ese.` : `They come up when searching “${page.role}”${page.city ? ` in ${page.city}` : ""}, but the role isn't exactly that.`}</p>
          <div className="mt-3 space-y-2">{related.map((j) => <JobRow key={j.id} j={j} lang={lang} />)}</div>
        </section>
      )}
      <AlertForm lang={lang} role={page.role} where={page.w} />

      {faq.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-extrabold">{es ? "Preguntas frecuentes" : "FAQ"}</h2>
          <div className="mt-3 divide-y border-y" style={{ borderColor: LINE }}>
            {faq.map(([q, a]) => (
              <details key={q} className="py-3">
                <summary className="cursor-pointer font-bold">{q}</summary>
                <p className="mt-1 text-sm" style={{ color: MUTED }}>{a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {(sameRole.length > 0 || sameCity.length > 0) && (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {sameRole.length > 0 && (
            <section>
              <h2 className="font-extrabold">{es ? `${page.role} en otras ciudades` : `${page.role} in other cities`}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {sameRole.map((p) => (
                  <Link key={p.s} to={pathFor(lang, p.s)} className="rounded-full border px-3 py-1.5 text-sm font-semibold hover:border-gray-400" style={{ borderColor: LINE }}>{p.city || (es ? "Todas" : "All")}</Link>
                ))}
              </div>
            </section>
          )}
          {sameCity.length > 0 && (
            <section>
              <h2 className="font-extrabold">{es ? `Otros empleos en ${page.city}` : `Other jobs in ${page.city}`}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {sameCity.map((p) => (
                  <Link key={p.s} to={pathFor(lang, p.s)} className="rounded-full border px-3 py-1.5 text-sm font-semibold hover:border-gray-400" style={{ borderColor: LINE }}>{p.role}</Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </Shell>
  );
}

// Descripción en párrafos y listas (las ofertas llegan como texto plano)
function Description({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="mt-6 space-y-3 text-[15px] leading-relaxed" style={{ color: "#374151" }}>
      {blocks.map((b, i) => {
        const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
        const bullets = lines.filter((l) => /^([•\-*·–]|\d+[.)])\s+/.test(l));
        if (bullets.length >= 2 && bullets.length >= lines.length - 1) {
          const head = lines.find((l) => !bullets.includes(l));
          return (
            <div key={i}>
              {head && <p className="font-bold" style={{ color: INK }}>{head}</p>}
              <ul className="mt-1 list-disc space-y-1 pl-5">{bullets.map((l, k) => <li key={k}>{l.replace(/^([•\-*·–]|\d+[.)])\s+/, "")}</li>)}</ul>
            </div>
          );
        }
        if (lines.length === 1 && lines[0].length < 60 && /:$|^[A-ZÁÉÍÓÚ][^.]*$/.test(lines[0])) return <h2 key={i} className="pt-2 text-base font-extrabold" style={{ color: INK }}>{lines[0].replace(/:$/, "")}</h2>;
        return <p key={i} className="whitespace-pre-line">{b}</p>;
      })}
    </div>
  );
}

function Share({ url, title, lang }: { url: string; title: string; lang: Lang }) {
  const es = lang === "es";
  const [ok, setOk] = useState(false);
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="font-bold">{es ? "Compartir:" : "Share:"}</span>
      <a className="rounded-lg px-3 py-1.5 font-bold text-white" style={{ background: "#1FAF55" }} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${title} 👉 ${url}`)}`}>WhatsApp</a>
      <a className="rounded-lg px-3 py-1.5 font-bold text-white" style={{ background: "#0A66C2" }} target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>LinkedIn</a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setOk(true);
            setTimeout(() => setOk(false), 1500);
          } catch {
            /* nada */
          }
        }}
        className="rounded-lg border px-3 py-1.5 font-bold"
        style={{ borderColor: LINE }}
      >
        {ok ? (es ? "¡Copiado!" : "Copied!") : es ? "Copiar enlace" : "Copy link"}
      </button>
    </div>
  );
}

// /oferta/:id — ficha de una oferta con schema JobPosting (Google for Jobs)
export function JobDetailPage() {
  const { id = "" } = useParams();
  const [job, setJob] = useState<JobDetail | null | undefined>(undefined);
  const [similar, setSimilar] = useState<PubJob[]>([]);
  // La interfaz va en el idioma del visitante (el que eligió en la web o el de su navegador), no en el de la oferta
  const lang: Lang = (() => {
    try {
      const s = localStorage.getItem("jb_lang");
      if (s === "es" || s === "en") return s;
      if (/\/(es|empleo|empleos)(\/|$)/.test(new URL(document.referrer || "x:").pathname)) return "es";
      if (/\/(en|jobs)(\/|$)/.test(new URL(document.referrer || "x:").pathname)) return "en";
      return navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
    } catch {
      return "es";
    }
  })();
  const es = lang === "es";

  useEffect(() => {
    const n = Number(id);
    if (!Number.isFinite(n)) return setJob(null);
    jobPublic(n).then(setJob);
    track("view_job", { id: n });
  }, [id]);

  useEffect(() => {
    if (!job) return;
    const q = job.title.split(/[,(\-–|/]/)[0].trim().split(/\s+/).slice(0, 3).join(" ");
    searchJobs(q, job.remote ? (es ? "remoto" : "remote") : (job.location || "").split(",")[0], 6).then((r) => setSimilar(r.filter((x) => x.id !== job.id).slice(0, 5)));
  }, [job, es]);

  useEffect(() => {
    if (job === null) {
      setMeta(es ? "Oferta no disponible · Jobersity" : "Job no longer available · Jobersity", es ? "Esta oferta ya no está disponible." : "This job is no longer available.", `/oferta/${id}`, lang, undefined, { noindex: true });
      return;
    }
    if (!job) return;
    const posted = job.posted_at ? new Date(job.posted_at) : new Date();
    const valid = new Date(posted.getTime() + 60 * 86400000);
    const desc = decode(job.description || "").trim();
    const ld: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: job.title,
      description: desc ? desc.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>") : job.title,
      datePosted: posted.toISOString(),
      validThrough: valid.toISOString(),
      hiringOrganization: { "@type": "Organization", name: job.company || "Confidential" },
      directApply: false,
      identifier: { "@type": "PropertyValue", name: "Jobersity", value: String(job.id) },
      url: `${SITE}/oferta/${job.id}`,
    };
    if (job.job_type) ld.employmentType = /part/i.test(job.job_type) ? "PART_TIME" : /contract|temp/i.test(job.job_type) ? "CONTRACTOR" : /intern/i.test(job.job_type) ? "INTERN" : "FULL_TIME";
    const s = parseSalary(job.salary);
    if (s) ld.baseSalary = { "@type": "MonetaryAmount", currency: s.cur, value: { "@type": "QuantitativeValue", minValue: s.lo, maxValue: s.hi, unitText: s.per === "m" ? "MONTH" : "YEAR" } };
    if (job.remote) {
      ld.jobLocationType = "TELECOMMUTE";
      ld.applicantLocationRequirements = { "@type": "Country", name: job.location || "Worldwide" };
    } else {
      ld.jobLocation = { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location || "" } };
    }
    const old = Date.now() - posted.getTime() > 60 * 86400000;
    setMeta(
      `${job.title} · ${job.company}${job.location ? ` · ${job.location}` : ""} | Jobersity`,
      [`${job.title} ${es ? "en" : "at"} ${job.company}${job.location ? ` (${job.location})` : ""}.`, offerSnippet(desc, 110)].filter(Boolean).join(" ") || job.title,
      `/oferta/${job.id}`,
      lang,
      old ? undefined : ld,
      { noindex: old },
    );
  }, [job, lang, es, id]);

  if (job === undefined)
    return (
      <Shell lang={lang}>
        <div className="space-y-3" aria-busy="true">
          <div className="h-10 w-2/3 animate-pulse rounded-lg" style={{ background: "#F3F4F6" }} />
          <div className="h-5 w-1/3 animate-pulse rounded-lg" style={{ background: "#F3F4F6" }} />
          <div className="h-40 animate-pulse rounded-xl" style={{ background: "#F3F4F6" }} />
        </div>
      </Shell>
    );
  if (job === null)
    return (
      <Shell lang={lang}>
        <h1 className="text-2xl font-extrabold">{es ? "Esta oferta ya no está disponible" : "This job is no longer available"}</h1>
        <p className="mt-2" style={{ color: MUTED }}>{es ? "Las ofertas caducan rápido. Estas son las búsquedas con más ofertas hoy:" : "Jobs expire fast. These searches have the most jobs today:"}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SEO_PAGES.filter((p) => p.l === lang && !p.city).slice(0, 12).map((p) => (
            <Link key={p.s} to={pathFor(lang, p.s)} className="rounded-full border px-3 py-1.5 text-sm font-semibold hover:border-gray-400" style={{ borderColor: LINE }}>{p.role}</Link>
          ))}
        </div>
        <Link to={`${es ? "/es" : "/en"}#empezar`} className="mt-6 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Que mi agente me avise de las nuevas" : "Have my agent alert me to new ones"}</Link>
      </Shell>
    );

  const roleSlug = slugify(job.title.split(/[,(\-–|/]/)[0]).split("-").slice(0, 3).join("-");
  const days = job.posted_at ? Math.floor((Date.now() - new Date(job.posted_at).getTime()) / 86400000) : null;
  const desc = job.description ? decode(job.description).trim() : "";
  const url = `${SITE}/oferta/${job.id}`;
  const applyLink = `${es ? "/es" : "/en"}?role=${encodeURIComponent(job.title.slice(0, 60))}${job.remote ? "&mode=remote" : ""}#empezar`;

  return (
    <Shell lang={lang}>
      <nav className="text-sm" style={{ color: MUTED }} aria-label={es ? "Ruta" : "Breadcrumb"}>
        <Link to={es ? "/empleos" : "/jobs"} className="hover:underline">{es ? "Ofertas" : "Jobs"}</Link> › {job.company}
      </nav>
      <div className="mt-3 grid gap-8 pb-20 md:grid-cols-[minmax(0,1fr)_300px] md:pb-0">
        <article className="min-w-0">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">{job.title}</h1>
          <p className="mt-2 text-lg font-semibold">{job.company}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {job.location && <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#F3F4F6" }}>📍 {job.location}</span>}
            {job.remote && <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#F3F4F6" }}>🌍 {es ? "Remoto" : "Remote"}</span>}
            {job.job_type && <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#F3F4F6" }}>🗂️ {job.job_type}</span>}
            <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#F3F4F6" }}>💶 {job.salary || (es ? "Sueldo no publicado" : "Pay not published")}</span>
            {job.posted_at && <span className="rounded-full px-3 py-1 font-semibold" style={{ background: days !== null && days > 30 ? "#FEF3C7" : "#F3F4F6" }}>🕒 {ago(job.posted_at, lang)}{days !== null && days > 30 ? (es ? " · puede estar cerrada" : " · may be closed") : ""}</span>}
          </div>
          {desc ? (
            <Description text={desc} />
          ) : (
            <p className="mt-6 rounded-xl p-4 text-[15px]" style={{ background: "#F8FAFC", color: "#374151" }}>
              {es
                ? `${job.company} no ha publicado más detalles aquí. Abre la oferta original para leerla entera, o deja que tu agente prepare la candidatura con lo que pide un puesto de ${job.title}.`
                : `${job.company} hasn't published more details here. Open the original posting to read it in full, or let your agent prepare the application based on what a ${job.title} role asks for.`}
            </p>
          )}
          <Share url={url} title={`${job.title} · ${job.company}`} lang={lang} />
          <p className="mt-6 text-xs" style={{ color: MUTED }}>
            {es ? "¿Oferta falsa, caducada o con datos raros? Escríbenos con el número " : "Fake, expired or odd job? Email us with reference "}
            <b>#{job.id}</b>{es ? " a " : " to "}<CopyText text={CONFIG.contactEmail} lang={lang} />
            {job.source === "adzuna" ? <> · <a href="https://www.adzuna.es" target="_blank" rel="noopener noreferrer" className="underline">Jobs by Adzuna</a></> : sourceInfo(job.source)?.board ? <> · {es ? "Vía" : "Via"} <a href={sourceInfo(job.source)!.url} target="_blank" rel="noopener noreferrer" className="underline">{sourceInfo(job.source)!.name}</a></> : null}
          </p>
        </article>
        <aside className="md:sticky md:top-24 md:self-start">
          <div className="rounded-2xl border p-5" style={{ borderColor: LINE }}>
            <p className="font-extrabold">{es ? "¿Te encaja?" : "Is it a fit?"}</p>
            <p className="mt-1 text-sm" style={{ color: MUTED }}>
              {es ? "Sube tu CV: tu agente te dice tu % de encaje, prepara la candidatura y te ayuda con la entrevista." : "Upload your CV: your agent tells you your match %, prepares the application and helps you with the interview."}
            </p>
            <Link to={applyLink} onClick={() => track("seo_cta", { job: job.id })} className="mt-4 block rounded-xl px-4 py-3 text-center font-bold text-white" style={{ background: RED }}>
              {es ? "Que mi agente aplique →" : "Let my agent apply →"}
            </Link>
            <a href={job.url} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 block rounded-xl border px-4 py-3 text-center text-sm font-bold" style={{ borderColor: LINE }}>
              {es ? "Ver la oferta original ↗" : "View original posting ↗"}
            </a>
          </div>
          {similar.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-extrabold">{es ? "Ofertas parecidas" : "Similar jobs"}</p>
              <div className="mt-2 space-y-2">{similar.map((j) => <JobRow key={j.id} j={j} lang={lang} />)}</div>
            </div>
          )}
          {roleSlug && (
            <Link to={pathFor(lang, roleSlug)} className="mt-3 block text-sm font-bold underline" style={{ color: MUTED }}>
              {es ? "Ver todas las ofertas parecidas" : "See all similar jobs"}
            </Link>
          )}
        </aside>
      </div>
      {/* CTA fijo en móvil */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 p-3 backdrop-blur md:hidden" style={{ borderColor: LINE, paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}>
        <Link to={applyLink} onClick={() => track("seo_cta", { job: job.id, from: "sticky" })} className="block rounded-xl px-4 py-3 text-center font-bold text-white" style={{ background: RED }}>
          {es ? "Que mi agente aplique →" : "Let my agent apply →"}
        </Link>
      </div>
    </Shell>
  );
}
