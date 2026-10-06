import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { searchJobs, jobPublic, PubJob, JobDetail, track, slugify } from "@/lib/jb";
import { SEO_PAGES, SeoPage } from "@/lib/seo-pages";
import { JobRow, ago } from "@/components/DemoSearch";
import RealHomes from "@/components/RealHomes";
import type { Lang } from "@/lib/i18n";

const RED = "#E8192C";
const INK = "#111827";
const MUTED = "#6B7280";
const LINE = "#ECECEC";

// las descripciones vienen con entidades HTML (&nbsp;, &amp;…): se decodifican como texto, sin ejecutar nada
function decode(s: string): string {
  const t = document.createElement("textarea");
  t.innerHTML = s;
  return t.value.replace(/\u00a0/g, " ");
}

// ---- meta para buscadores (título, descripción, canonical y JSON-LD) ----
export function setMeta(title: string, desc: string, path: string, lang: Lang, ld?: object) {
  document.title = title;
  document.documentElement.lang = lang;
  const put = (sel: string, attr: string, val: string, create: () => HTMLElement) => {
    let el = document.head.querySelector(sel) as HTMLElement | null;
    if (!el) {
      el = create();
      document.head.appendChild(el);
    }
    el.setAttribute(attr, val);
  };
  put('meta[name="description"]', "content", desc.slice(0, 300), () => Object.assign(document.createElement("meta"), { name: "description" }));
  put('link[rel="canonical"]', "href", `https://jobersity.com${path}`, () => Object.assign(document.createElement("link"), { rel: "canonical" }));
  put('meta[property="og:title"]', "content", title, () => {
    const m = document.createElement("meta");
    m.setAttribute("property", "og:title");
    return m;
  });
  document.getElementById("jb-ld")?.remove();
  if (ld) {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = "jb-ld";
    s.text = JSON.stringify(ld);
    document.head.appendChild(s);
  }
}

export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const es = lang === "es";
  return (
    <div className="min-h-screen bg-white" style={{ color: INK, fontFamily: "Inter, system-ui, -apple-system, sans-serif" }}>
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur" style={{ borderColor: LINE }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-6">
          <Link to={es ? "/es" : "/en"} className="flex items-center gap-2 text-[19px] font-extrabold tracking-tight" aria-label="Jobersity">
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="9" fill={RED} /><path d="M21.5 9.5a8 8 0 1 0 1.6 11.3A6.4 6.4 0 0 1 21.5 9.5z" fill="#fff" /></svg>
            jobersity
          </Link>
          <nav className="flex items-center gap-4 text-sm font-semibold" style={{ color: MUTED }}>
            <Link to={es ? "/empleos" : "/jobs"} className="hidden hover:text-black sm:inline">{es ? "Ofertas" : "Jobs"}</Link>
            <Link to={`${es ? "/es" : "/en"}#empezar`} className="rounded-xl px-4 py-2 font-bold text-white" style={{ background: RED }}>{es ? "Sube tu CV gratis" : "Upload your CV free"}</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10 md:px-6">{children}</main>
      <footer className="border-t" style={{ borderColor: LINE }}>
        <div className="mx-auto flex max-w-5xl flex-wrap gap-x-5 gap-y-2 px-4 py-8 text-sm md:px-6" style={{ color: MUTED }}>
          <span>© {new Date().getFullYear()} Jobersity · Equinox Investment Group LLC</span>
          <Link to="/privacy" className="hover:text-black">{es ? "Privacidad" : "Privacy"}</Link>
          <Link to="/terms" className="hover:text-black">{es ? "Términos" : "Terms"}</Link>
        </div>
      </footer>
    </div>
  );
}

function AgentCta({ lang, role }: { lang: Lang; role: string }) {
  const es = lang === "es";
  return (
    <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl p-6 text-white sm:flex-row sm:items-center sm:justify-between" style={{ background: INK }}>
      <div>
        <p className="text-lg font-extrabold">{es ? "No apliques una a una." : "Don't apply one by one."}</p>
        <p className="mt-1 text-sm opacity-80">
          {es
            ? "Sube tu CV y tu agente de Jobersity busca, prepara y envía tus candidaturas cada día, y te avisa cuando una empresa quiere entrevistarte."
            : "Upload your CV and your Jobersity agent finds, prepares and sends your applications every day, and tells you when a company wants to interview you."}
        </p>
      </div>
      <Link
        to={`${es ? "/es" : "/en"}?role=${encodeURIComponent(role)}#empezar`}
        onClick={() => track("seo_cta", { role: role.slice(0, 60) })}
        className="whitespace-nowrap rounded-xl px-5 py-3 font-bold text-white"
        style={{ background: RED }}
      >
        {es ? "Activar mi agente gratis →" : "Activate my agent free →"}
      </Link>
    </div>
  );
}

// Rango de sueldos publicado en las ofertas de la página (solo la moneda y periodo más frecuentes)
function salaryRange(jobs: PubJob[], lang: Lang): string | null {
  const rows: { cur: string; per: string; lo: number; hi: number }[] = [];
  for (const j of jobs) {
    const s = (j.salary || "").replace(/\./g, "").replace(/,(\d{3})/g, "$1");
    const nums = (s.match(/\d{4,7}/g) || []).map(Number).filter((n) => n >= 8000 && n <= 900000);
    const cur = (s.match(/\b(EUR|USD|GBP|MXN|ARS|COP|CHF|DKK|SEK|PLN|CAD|AUD)\b/i)?.[1] || (s.includes("€") ? "EUR" : s.includes("$") ? "USD" : s.includes("£") ? "GBP" : "")).toUpperCase();
    if (!nums.length || !cur) continue;
    rows.push({ cur, per: /mes|month/i.test(s) ? "m" : "y", lo: Math.min(...nums), hi: Math.max(...nums) });
  }
  if (rows.length < 3) return null;
  const key = (r: { cur: string; per: string }) => r.cur + r.per;
  const counts = new Map<string, number>();
  rows.forEach((r) => counts.set(key(r), (counts.get(key(r)) || 0) + 1));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const sel = rows.filter((r) => key(r) === top).sort((a, b) => a.lo - b.lo);
  if (sel.length < 3) return null;
  const q = (arr: number[], p: number) => arr[Math.min(arr.length - 1, Math.floor(p * (arr.length - 1)))];
  const los = sel.map((r) => r.lo).sort((a, b) => a - b);
  const his = sel.map((r) => r.hi).sort((a, b) => a - b);
  const fmt = (n: number) => n.toLocaleString(lang === "es" ? "es-ES" : "en-GB");
  const per = sel[0].per === "m" ? (lang === "es" ? "/mes" : "/month") : lang === "es" ? "/año" : "/year";
  return `${fmt(q(los, 0.25))} – ${fmt(q(his, 0.75))} ${sel[0].cur}${per} · ${lang === "es" ? `según ${sel.length} ofertas con sueldo publicado` : `from ${sel.length} jobs with published pay`}`;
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
      es ? "Ofertas de empleo por puesto y ciudad · Jobersity" : "Jobs by role and city · Jobersity",
      es ? "Miles de ofertas de empleo actualizadas cada día en España, Latinoamérica, Europa y remoto. Sube tu CV y tu agente aplica por ti." : "Thousands of jobs updated daily across Europe, the US and remote. Upload your CV and your agent applies for you.",
      es ? "/empleos" : "/jobs",
      lang,
    );
    track("view_seo", { page: "index" });
  }, [es, lang]);
  return (
    <Shell lang={lang}>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Ofertas de empleo por puesto y ciudad" : "Jobs by role and city"}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
        {es ? "Ofertas reales sacadas cada día de las páginas de empleo de miles de empresas. Elige tu búsqueda:" : "Real jobs pulled every day from thousands of company career pages. Pick your search:"}
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {byRole.map(([role, list]) => (
          <div key={role}>
            <h2 className="font-extrabold">{role}</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {list.map((p) => (
                <li key={p.s}>
                  <Link to={`/${es ? "empleo" : "jobs"}/${p.s}`} className="hover:underline" style={{ color: MUTED }}>
                    {p.city ? `${role} ${es ? "en" : "in"} ${p.city}` : `${es ? "Todas las ofertas de" : "All"} ${role}${es ? "" : " jobs"}`}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-10 text-sm" style={{ color: MUTED }}>
        {es ? "¿Prefieres buscar en inglés? " : "Prefer Spanish? "}
        <Link to={es ? "/jobs" : "/empleos"} className="font-bold underline">{es ? "Jobs in English" : "Empleos en español"}</Link>
      </p>
    </Shell>
  );
}

// /empleo/:slug y /jobs/:slug: ofertas de un puesto en una ciudad
export function JobSearchPage({ lang }: { lang: Lang }) {
  const { slug = "" } = useParams();
  const es = lang === "es";
  const page = useMemo(() => parseSlug(slug, lang), [slug, lang]);
  const [jobs, setJobs] = useState<PubJob[] | null>(null);
  const title = page.city
    ? es ? `Empleo de ${page.role} en ${page.city}` : `${page.role} jobs in ${page.city}`
    : es ? `Ofertas de empleo de ${page.role}` : `${page.role} jobs`;

  useEffect(() => {
    setJobs(null);
    searchJobs(page.q, page.w, 30).then(setJobs);
    track("view_seo", { page: slug.slice(0, 80) });
  }, [page.q, page.w, slug]);

  useEffect(() => {
    if (jobs === null) return;
    const n = jobs.length;
    setMeta(
      `${title} · ${n} ${es ? "ofertas hoy" : "jobs today"} | Jobersity`,
      es
        ? `${n} ofertas de ${page.role}${page.city ? ` en ${page.city}` : ""} publicadas recientemente. Sube tu CV y tu agente de Jobersity aplica por ti y te prepara la entrevista con IA.`
        : `${n} recent ${page.role} jobs${page.city ? ` in ${page.city}` : ""}. Upload your CV and your Jobersity agent applies for you and preps your interview with AI.`,
      `/${es ? "empleo" : "jobs"}/${slug}`,
      lang,
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: title,
        itemListElement: jobs.filter((j) => j.source !== "adzuna").slice(0, 20).map((j, i) => ({ "@type": "ListItem", position: i + 1, url: `https://jobersity.com/oferta/${j.id}`, name: j.title })),
      },
    );
  }, [jobs, title, es, page.role, page.city, slug, lang]);

  const related = SEO_PAGES.filter((p) => p.l === lang && p.s !== slug && (p.q === page.q || (page.w && p.w === page.w))).slice(0, 12);

  return (
    <Shell lang={lang}>
      <nav className="text-sm" style={{ color: MUTED }}>
        <Link to={es ? "/empleos" : "/jobs"} className="hover:underline">{es ? "Ofertas" : "Jobs"}</Link> › {page.role}
      </nav>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
        {jobs === null
          ? es ? "Buscando ofertas…" : "Finding jobs…"
          : es
            ? `${jobs.length} ofertas publicadas en los últimos 60 días, ordenadas por encaje y fecha. Se actualiza cada día.`
            : `${jobs.length} jobs posted in the last 60 days, sorted by fit and date. Updated daily.`}
      </p>
      {jobs && salaryRange(jobs, lang) && (
        <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl px-4 py-2.5 text-sm" style={{ background: "#F3F4F6" }}>
          <b>💶 {es ? "Sueldo habitual" : "Typical pay"}:</b> {salaryRange(jobs, lang)}
        </p>
      )}
      <AgentCta lang={lang} role={page.role} />
      <div className="mt-6 space-y-2">
        {jobs?.map((j) => <JobRow key={j.id} j={j} lang={lang} />)}
        {jobs?.length === 0 && (
          <p className="rounded-xl border p-4 text-sm" style={{ borderColor: LINE, color: MUTED }}>
            {es ? "Ahora mismo no hay ofertas para esta búsqueda. Sube tu CV y tu agente te avisará en cuanto salgan." : "No jobs for this search right now. Upload your CV and your agent will tell you as soon as they appear."}
          </p>
        )}
      </div>
      {/^(remoto|remote)$/i.test(page.w.trim()) && <RealHomes lang={lang} medium="seo" />}
      {related.length > 0 && (
        <div className="mt-10">
          <h2 className="font-extrabold">{es ? "Búsquedas relacionadas" : "Related searches"}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {related.map((p) => (
              <Link key={p.s} to={`/${es ? "empleo" : "jobs"}/${p.s}`} className="rounded-full border px-3 py-1.5 text-sm font-semibold hover:border-gray-400" style={{ borderColor: LINE }}>
                {p.city ? `${p.role} · ${p.city}` : p.role}
              </Link>
            ))}
          </div>
        </div>
      )}
    </Shell>
  );
}

// /oferta/:id — ficha de una oferta con schema JobPosting (Google for Jobs)
export function JobDetailPage() {
  const { id = "" } = useParams();
  const [job, setJob] = useState<JobDetail | null | undefined>(undefined);
  const lang: Lang = job?.lang === "es" ? "es" : (() => {
    try {
      return localStorage.getItem("jb_lang") === "en" ? "en" : navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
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
    };
    if (job.job_type) ld.employmentType = /part/i.test(job.job_type) ? "PART_TIME" : /contract|temp/i.test(job.job_type) ? "CONTRACTOR" : /intern/i.test(job.job_type) ? "INTERN" : "FULL_TIME";
    if (job.remote) {
      ld.jobLocationType = "TELECOMMUTE";
      ld.applicantLocationRequirements = { "@type": "Country", name: job.location || "Worldwide" };
    } else {
      ld.jobLocation = { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location || "" } };
    }
    setMeta(
      `${job.title} · ${job.company}${job.location ? ` · ${job.location}` : ""} | Jobersity`,
      desc.slice(0, 160) || job.title,
      `/oferta/${job.id}`,
      lang,
      ld,
    );
  }, [job, lang]);

  if (job === undefined) return <Shell lang={lang}><p style={{ color: MUTED }}>…</p></Shell>;
  if (job === null)
    return (
      <Shell lang={lang}>
        <h1 className="text-2xl font-extrabold">{es ? "Esta oferta ya no está disponible" : "This job is no longer available"}</h1>
        <p className="mt-2" style={{ color: MUTED }}>{es ? "Las ofertas caducan rápido. Mira las que hay hoy:" : "Jobs expire fast. See today's:"}</p>
        <Link to={es ? "/empleos" : "/jobs"} className="mt-4 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Ver ofertas" : "See jobs"}</Link>
      </Shell>
    );

  const roleSlug = slugify(job.title.split(/[,(\-–|/]/)[0]).split("-").slice(0, 3).join("-");
  return (
    <Shell lang={lang}>
      <nav className="text-sm" style={{ color: MUTED }}>
        <Link to={es ? "/empleos" : "/jobs"} className="hover:underline">{es ? "Ofertas" : "Jobs"}</Link> › {job.company}
      </nav>
      <div className="mt-3 grid gap-8 md:grid-cols-[1fr_300px]">
        <article className="min-w-0">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">{job.title}</h1>
          <p className="mt-2 text-lg font-semibold">{job.company}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {job.location && <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#F3F4F6" }}>📍 {job.location}</span>}
            {job.remote && <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#F3F4F6" }}>🌍 {es ? "Remoto" : "Remote"}</span>}
            {job.salary && <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#F3F4F6" }}>💶 {job.salary}</span>}
            {job.posted_at && <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#F3F4F6" }}>🕒 {ago(job.posted_at, lang)}</span>}
          </div>
          <div className="mt-6 whitespace-pre-line text-[15px] leading-relaxed" style={{ color: "#374151" }}>
            {(job.description && decode(job.description)) || (es ? "La empresa no ha publicado más detalles. Ábrela en su web para leerla entera." : "The company hasn't published more details. Open it on their site to read it in full.")}
          </div>
        </article>
        <aside className="md:sticky md:top-24 md:self-start">
          <div className="rounded-2xl border p-5" style={{ borderColor: LINE }}>
            <p className="font-extrabold">{es ? "¿Te encaja?" : "Is it a fit?"}</p>
            <p className="mt-1 text-sm" style={{ color: MUTED }}>
              {es ? "Sube tu CV: tu agente te dice tu % de encaje, prepara la candidatura y te ayuda con la entrevista." : "Upload your CV: your agent tells you your match %, prepares the application and helps you with the interview."}
            </p>
            <Link
              to={`${es ? "/es" : "/en"}?role=${encodeURIComponent(job.title.slice(0, 60))}#empezar`}
              onClick={() => track("seo_cta", { job: job.id })}
              className="mt-4 block rounded-xl px-4 py-3 text-center font-bold text-white"
              style={{ background: RED }}
            >
              {es ? "Que mi agente aplique →" : "Let my agent apply →"}
            </Link>
            <a href={job.url} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 block rounded-xl border px-4 py-3 text-center text-sm font-bold" style={{ borderColor: LINE }}>
              {es ? "Ver la oferta original" : "View original posting"}
            </a>
          </div>
          {roleSlug && (
            <Link to={`/${es ? "empleo" : "jobs"}/${roleSlug}`} className="mt-3 block text-sm font-bold underline" style={{ color: MUTED }}>
              {es ? "Más ofertas parecidas" : "More similar jobs"}
            </Link>
          )}
        </aside>
      </div>
    </Shell>
  );
}
